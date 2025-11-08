
'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { UploadCloud, X, RefreshCw, Loader2, Check } from 'lucide-react'
import { CreatorDashboardDock } from '@/components/dashboard/creator-dock'
import { useUser, useDatabase } from '@/firebase'
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { ref as databaseRef, set, onValue } from "firebase/database";
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'

const MAX_IMAGES = 9;

export default function MoodboardPage() {
  const { user, isUserLoading } = useUser();
  const db = useDatabase();
  const storage = getStorage();
  const { toast } = useToast();

  const [localImages, setLocalImages] = useState<{file: File, url: string}[]>([]);
  const [savedImageUrls, setSavedImageUrls] = useState<string[]>([]);
  const [isProfileLoading, setProfileLoading] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (user && db) {
        setProfileLoading(true);
        const userProfileRef = databaseRef(db, `creatorProfiles/${user.uid}/moodboardImages`);
        const unsubscribe = onValue(userProfileRef, (snapshot) => {
            const data = snapshot.val();
            setSavedImageUrls(data || []);
            setProfileLoading(false);
        }, (error) => {
            console.error("Error fetching moodboard: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not load your moodboard.' });
            setProfileLoading(false);
        });
        
        return () => unsubscribe();
    } else if (!isUserLoading) {
        setProfileLoading(false);
    }
  }, [user, db, isUserLoading, toast]);


  const allImages = [...savedImageUrls, ...localImages.map(i => i.url)];
  const isComplete = allImages.length === MAX_IMAGES;

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const remainingSlots = MAX_IMAGES - allImages.length;
    const filesToUpload = files.slice(0, remainingSlots);
    
    if (filesToUpload.length > 0) {
      const newImageObjects = filesToUpload.map(file => ({file, url: URL.createObjectURL(file)}));
      setLocalImages(prev => [...prev, ...newImageObjects]);
      setIsDirty(true);
    }
  }

  const removeImage = (index: number, type: 'saved' | 'local') => {
    if (type === 'saved') {
        setSavedImageUrls(prev => prev.filter((_, i) => i !== index));
    } else {
        setLocalImages(prev => prev.filter((_, i) => i !== (index - savedImageUrls.length)));
    }
    setIsDirty(true);
  }

  const handleSave = () => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Not logged in.'});
        return;
    }
    if (!isDirty && localImages.length === 0) return;

    setIsSaving(true);
    setJustSaved(false);

    // Get a list of the local image URLs for the optimistic UI update
    const newImageUrls = localImages.map(img => img.url);
    const finalImageUrls = [...savedImageUrls, ...newImageUrls];

    // Optimistically update the UI
    setSavedImageUrls(finalImageUrls);
    setLocalImages([]);
    setIsDirty(false);
    
    // We only want to show the saving/saved state if there were actual local images to upload
    const hadLocalImagesToUpload = localImages.length > 0;
    if (hadLocalImagesToUpload) {
      setIsSaving(false);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000); // Show checkmark for 2 seconds
    } else {
      setIsSaving(false);
    }


    // Upload and update in the background
    const uploadPromises = localImages.map(async (image) => {
      const sRef = storageRef(storage, `users/${user.uid}/moodboard/${image.file.name}_${Date.now()}`);
      await uploadBytes(sRef, image.file);
      return getDownloadURL(sRef);
    });

    // Create a list of URLs that are already persisted (not blob URLs)
    const previouslySavedUrls = savedImageUrls.filter(url => !url.startsWith('blob:'));

    Promise.all(uploadPromises).then(uploadedUrls => {
        // Once uploads are complete, create the final array of persisted URLs
        const finalPersistedUrls = [...previouslySavedUrls, ...uploadedUrls];
        const userProfileRef = databaseRef(db, `creatorProfiles/${user.uid}/moodboardImages`);
        set(userProfileRef, finalPersistedUrls).catch(error => {
           console.error("Error saving moodboard to RTDB:", error);
           toast({ variant: 'destructive', title: 'Save failed', description: 'Could not save your moodboard URLs.' });
           // Here you might want to implement a rollback mechanism
        });
    }).catch(error => {
        console.error("Error uploading images:", error);
        toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not upload your images.' });
        // Rollback UI to the state before the optimistic update
        setSavedImageUrls(savedImageUrls); 
        // Note: The local images are lost in this simple rollback, a more complex implementation could restore them.
    });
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
                   {(isDirty || localImages.length > 0) && (
                     <Button onClick={handleSave} disabled={isSaving || justSaved}>
                       {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : justSaved ? <Check className="mr-2 h-4 w-4" /> : null}
                       {justSaved ? 'Saved!' : 'Save Moodboard'}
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
