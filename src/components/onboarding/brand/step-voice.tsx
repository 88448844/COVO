'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormDescription } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Mic, Pause, Play, Trash2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export default function StepVoice() {
  const { setValue, watch } = useFormContext();
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(watch('voiceNote'));
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Sync state with form value on initial load
    const initialVoiceNote = watch('voiceNote');
    if (initialVoiceNote && !audioURL) {
      setAudioURL(initialVoiceNote);
    }
  }, [watch, audioURL]);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm;codecs=opus' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioURL(audioUrl);

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          setValue('voiceNote', base64data, { shouldDirty: true });
        };

        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop()); // Stop the mic access
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setAudioURL(null); // Clear previous recording
      setValue('voiceNote', null);

    } catch (err) {
      console.error("Failed to start recording", err);
      alert("Could not start recording. Please ensure you have given microphone permissions.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTogglePlay = () => {
    if (audioPlayerRef.current) {
        if (isPlaying) {
            audioPlayerRef.current.pause();
        } else {
            audioPlayerRef.current.play();
        }
        setIsPlaying(!isPlaying);
    }
  }

  const handleDeleteRecording = () => {
    setAudioURL(null);
    setValue('voiceNote', null);
    if (audioPlayerRef.current) {
        audioPlayerRef.current.src = '';
    }
  }
  
  useEffect(() => {
    const audio = audioPlayerRef.current;
    const handleEnded = () => setIsPlaying(false);
    if(audio) {
        audio.addEventListener('ended', handleEnded);
        return () => audio.removeEventListener('ended', handleEnded);
    }
  }, []);

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle>Tell Us About Your Brand</CardTitle>
          <CardDescription>Record a short voice note (1-2 minutes). The more detail, the better our AI can build your profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <FormItem>
            <FormLabel className="sr-only">Record your brand pitch</FormLabel>
            <FormDescription className="text-center pb-4">
              Not sure what to say? Try covering your mission, top products, target audience, and key marketing goals.
            </FormDescription>
            <div className='flex flex-col items-center justify-center gap-4'>
                {!audioURL ? (
                    <Button 
                        type='button' 
                        size="icon" 
                        className={`h-24 w-24 rounded-full transition-all duration-300 ${isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-primary'}`}
                        onClick={isRecording ? handleStopRecording : handleStartRecording}
                    >
                        <Mic className="h-12 w-12" />
                    </Button>
                ) : (
                    <div className="w-full max-w-sm flex items-center gap-4 p-2 rounded-full border bg-muted">
                        <Button type="button" size="icon" className="rounded-full h-12 w-12" onClick={handleTogglePlay}>
                           {isPlaying ? <Pause className="h-6 w-6"/> : <Play className="h-6 w-6"/>}
                        </Button>
                         <div className="flex-1 h-2 bg-border rounded-full relative">
                            {/* This would be the progress bar */}
                         </div>
                         <audio ref={audioPlayerRef} src={audioURL} className="hidden" />
                         <Button type="button" size="icon" variant="ghost" className="rounded-full h-12 w-12" onClick={handleDeleteRecording}>
                           <Trash2 className="h-6 w-6 text-muted-foreground"/>
                         </Button>
                    </div>
                )}
                <p className="text-center text-muted-foreground font-medium mt-2">
                    {isRecording ? 'Recording... Click to Stop' : audioURL ? 'Recording saved. Review or delete.' : 'Click to Record'}
                </p>
            </div>
          </FormItem>
        </CardContent>
      </Card>
    </div>
  );
}
