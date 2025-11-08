
'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { UploadCloud, X, RefreshCw, Save, Loader2 } from 'lucide-react'
import { CreatorDashboardDock } from '@/components/dashboard/creator-dock'
import { useUser, useDoc, useMemoFirebase, errorEmitter } from '@/firebase'
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, getFirestore } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'
import { FirestorePermissionError } from '@/firebase/errors'

const MAX_IMAGES = 9;

type CreatorProfile = {
    moodboardImages?: string[];
}

export default function MoodboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = getFirestore();
  const storage = getStorage();
  const { toast } = useToast();

  const creatorProfileRef = useMemoFirebase(() => 
    user ? doc(firestore, `creatorProfiles/${user.uid}`) : null
  , [firestore, user]);
  
  const { data: creatorProfile, isLoading: isProfileLoading } = useDoc<CreatorProfile>(creatorProfileRef);

  const [localImages, setLocalImages] = useState<{file: File, url: string}[]>([]);
  const [savedImageUrls, setSavedImageUrls] = useState<string[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (creatorProfile && creatorProfile.moodboardImages) {
        setSavedImageUrls(creatorProfile.moodboardImages);
    }
  }, [creatorProfile]);

  const allImages = [...savedImageUrls, ...localImages.map(i => i.url)];
  const isComplete = allImages.length === MAX_IMAGES;

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const remainingSlots = MAX_IMAGES - allImages.length;
    const filesToUpload = files.slice(0, remainingSlots);
    
    const newImageObjects = filesToUpload.map(file => ({file, url: URL.createObjectURL(file)}));
    setLocalImages(prev => [...prev, ...newImageObjects]);
    setIsDirty(true);
  }

  const removeImage = (index: number, type: 'saved' | 'local') => {
    if (type === 'saved') {
        setSavedImageUrls(prev => prev.filter((_, i) => i !== index));
    } else {
        setLocalImages(prev => prev.filter((_, i) => i !== (index - savedImageUrls.length)));
    }
    setIsDirty(true);
  }

  const handleSave = async () => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Not logged in.'});
        return;
    }
    setIsSaving(true);
    
    try {
        const uploadedUrls = await Promise.all(
            localImages.map(async (image) => {
                const storageRef = ref(storage, `users/${user.uid}/moodboard/${image.file.name}_${Date.now()}`);
                const snapshot = await uploadBytes(storageRef, image.file);
                return getDownloadURL(snapshot.ref);
            })
        );
        
        const finalImageUrls = [...savedImageUrls, ...uploadedUrls];
        const docRef = doc(firestore, `creatorProfiles/${user.uid}`);
        const dataToSave = { moodboardImages: finalImageUrls, userId: user.uid };

        // Use the non-blocking Firestore write with proper error handling
        setDoc(docRef, dataToSave, { merge: true })
          .then(() => {
              setSavedImageUrls(finalImageUrls);
              setLocalImages([]);
              setIsDirty(false);
              toast({ title: 'Moodboard saved!' });
          })
          .catch(serverError => {
            // This now creates and emits a detailed error for debugging.
            const permissionError = new FirestorePermissionError({
              path: docRef.path,
              operation: 'update',
              requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', permissionError);

            // Also show a user-facing toast.
            toast({ variant: 'destructive', title: 'Save failed', description: 'Could not save your moodboard. Check the console for details.' });
          })
          .finally(() => {
             setIsSaving(false);
          });

    } catch (error) {
        console.error("Error during image upload:", error);
        toast({ variant: 'destructive', title: 'Upload failed', description: 'Could not upload images.' });
        setIsSaving(false);
    }
  }


  const resetMoodboard = () => {
    setLocalImages([]);
    setSavedImageUrls([]);
    setIsDirty(true);
  }
  
  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-background">
        <CreatorDashboardDock />
        <main className="flex-1 items-start gap-4 p-4 pt-24 sm:px-6 md:gap-8">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-4 w-2/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <CreatorDashboardDock />
      <main className="flex-1 items-start gap-4 p-4 pt-24 sm:px-6 md:gap-8">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>My Moodboard</CardTitle>
                  <CardDescription>
                    {isComplete 
                      ? "Your aesthetic is complete. Here's your final moodboard."
                      : `Upload up to ${MAX_IMAGES} images that define your style. (${allImages.length}/${MAX_IMAGES})`
                    }
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                   {isDirty && (
                     <Button onClick={handleSave} disabled={isSaving}>
                       {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                       Save Moodboard
                     </Button>
                   )}
                   {(isComplete || allImages.length > 0) && (
                    <Button variant="outline" onClick={resetMoodboard}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Reset
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {!isComplete && (
                <div className="mb-6">
                  <label
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-border border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, GIF</p>
                    </div>
                    <Input
                      id="image-upload"
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleImageUpload}
                      accept="image/*"
                      disabled={isComplete}
                    />
                  </label>
                </div>
              )}

              {allImages.length > 0 ? (
                 isComplete ? (
                    <div className="w-full max-w-xl mx-auto aspect-square">
                        <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-lg shadow-md aspect-square">
                        {allImages.map((src, index) => (
                            <div key={index} className="relative aspect-square">
                            <Image
                                src={src}
                                alt={`moodboard-image-${index}`}
                                fill
                                className="object-cover"
                            />
                            </div>
                        ))}
                        </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                      {allImages.map((src, index) => {
                         const isSaved = index < savedImageUrls.length;
                         return (
                            <div key={src} className="relative group aspect-square">
                            <Image
                                src={src}
                                alt={`moodboard-image-${index}`}
                                fill
                                className="object-cover rounded-lg"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                                <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                onClick={() => removeImage(index, isSaved ? 'saved' : 'local')}
                                >
                                <X className="h-5 w-5" />
                                </Button>
                            </div>
                            </div>
                         )
                      })}
                    </div>
                  )
              ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">Your moodboard is empty.</p>
                  <p className="text-sm text-muted-foreground">Start by uploading some images!</p>
                </div>
              )}
            </CardContent>
          </Card>
      </main>
    </div>
  )
}
