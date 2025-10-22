'use client';

import CovoLogo from '@/components/covo-logo';
import { Button } from '@/components/ui/button';
import { ArrowRight, Heart, MessageCircle, Send } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import TiltedCard from '@/components/ui/TiltedCard';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const Silk = dynamic(() => import('@/components/ui/silk'), {
  ssr: false,
});

const TikTokFeed = () => {
  const videoPlaceholder = PlaceHolderImages.find(p => p.id === 'tiktok-video-1');
  const creatorAvatar = PlaceHolderImages.find(p => p.id === 'creator-1');
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] bg-black">
      <Image
        src={videoPlaceholder?.imageUrl || ''}
        alt={videoPlaceholder?.imageHint || 'video placeholder'}
        fill
        className="object-cover opacity-80"
        data-ai-hint={videoPlaceholder?.imageHint}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
      <div className="absolute bottom-0 left-0 p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Image
            src={creatorAvatar?.imageUrl || ''}
            alt={creatorAvatar?.imageHint || 'creator avatar'}
            width={40}
            height={40}
            className="rounded-full border-2 border-primary"
            data-ai-hint={creatorAvatar?.imageHint}
          />
          <p className="font-bold">@elena_vibes</p>
        </div>
        <p className="text-sm">Unboxing the new #CovoCollab kit! ✨ So excited for this campaign!</p>
      </div>
      <div className="absolute bottom-10 right-2 flex flex-col items-center gap-4 text-white">
        <div className="flex flex-col items-center">
          <Button size="icon" variant="ghost" className="rounded-full text-white hover:bg-white/20 hover:text-red-500">
            <Heart className="h-7 w-7" />
          </Button>
          <span className="text-xs font-bold">12.3K</span>
        </div>
        <div className="flex flex-col items-center">
          <Button size="icon" variant="ghost" className="rounded-full text-white hover:bg-white/20">
            <MessageCircle className="h-7 w-7" />
          </Button>
          <span className="text-xs font-bold">245</span>
        </div>
        <div className="flex flex-col items-center">
          <Button size="icon" variant="ghost" className="rounded-full text-white hover:bg-white/20">
            <Send className="h-7 w-7" />
          </Button>
           <span className="text-xs font-bold">102</span>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <div className="absolute inset-0 -z-10">
        <Silk
          speed={1}
          scale={1.5}
          color="#A020F0"
          noiseIntensity={0.5}
          rotation={0}
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-background/80" />
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <div className="mr-4 hidden md:flex">
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <CovoLogo />
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link
                href="#"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                For Brands
              </Link>
              <Link
                href="#"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                For Creators
              </Link>
              <Link
                href="#"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                Pricing
              </Link>
            </nav>
          </div>
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <nav className="flex items-center">
              <Button asChild variant="ghost">
                <Link href="/dashboard">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard">Sign Up</Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container relative py-20 md:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="mx-auto max-w-3xl text-center lg:text-left lg:mx-0">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                The AI-Powered Influencer
                <span className="text-primary"> Collaboration</span> Platform
              </h1>
              <p className="mt-6 text-lg max-w-2xl mx-auto lg:mx-0 text-muted-foreground">
                COVO helps brands and creators connect, collaborate, and convert.
                Automate everything from campaign setup to reporting with your personal AI campaign manager.
              </p>
              <div className="mt-10 flex justify-center lg:justify-start gap-4">
                <Button size="lg" asChild>
                  <Link href="/dashboard">
                    I&apos;m a Brand
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/dashboard">
                    I&apos;m a Creator
                  </Link>
                </Button>
              </div>
            </div>
             <div className="flex items-center justify-center">
                <TiltedCard
                  containerHeight="600px"
                  containerWidth="300px"
                  imageHeight="100%"
                  imageWidth="100%"
                  scaleOnHover={1.05}
                  showMobileWarning={false}
                  showTooltip={false}
                  displayOverlayContent={true}
                  overlayContent={<TikTokFeed />}
                />
            </div>
          </div>
        </div>
      </main>
      <footer className="border-t border-border/40">
        <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
          <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
            <CovoLogo />
            <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
              The future of brand-creator collaborations.
            </p>
          </div>
          <p className="text-center text-sm text-muted-foreground md:text-left">
            &copy; {new Date().getFullYear()} Covo Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}