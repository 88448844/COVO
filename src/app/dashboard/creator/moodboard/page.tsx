
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { UploadCloud, X, RefreshCw } from 'lucide-react'
import { CreatorDashboardDock } from '@/components/dashboard/creator-dock'

const MAX_IMAGES = 9;

export default function MoodboardPage() {
  const [images, setImages] = useState<string[]>([])

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const remainingSlots = MAX_IMAGES - images.length;
    const filesToUpload = files.slice(0, remainingSlots);
    
    const newImageUrls = filesToUpload.map(file => URL.createObjectURL(file))
    setImages(prev => [...prev, ...newImageUrls])
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const resetMoodboard = () => {
    setImages([]);
  }
  
  const isComplete = images.length === MAX_IMAGES;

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
                      : "Upload up to 9 images that define your style. The more you add, the better we can match you."
                    }
                  </CardDescription>
                </div>
                {isComplete && (
                  <Button variant="outline" onClick={resetMoodboard}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset Moodboard
                  </Button>
                )}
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
                      <p className="text-xs text-muted-foreground">PNG, JPG, GIF ({images.length}/{MAX_IMAGES})</p>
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

              {images.length > 0 ? (
                 isComplete ? (
                    <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-lg shadow-md aspect-square">
                      {images.map((src, index) => (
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
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                      {images.map((src, index) => (
                        <div key={index} className="relative group aspect-square">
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
                              onClick={() => removeImage(index)}
                            >
                              <X className="h-5 w-5" />
                            </Button>
                          </div>
                        </div>
                      ))}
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
