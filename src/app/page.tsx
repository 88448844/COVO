'use client';

import CovoLogo from '@/components/covo-logo';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const Silk = dynamic(() => import('@/components/ui/silk'), {
  ssr: false,
});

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
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              The AI-Powered Influencer
              <span className="text-primary"> Collaboration</span> Platform
            </h1>
            <p className="mt-6 text-lg max-w-2xl mx-auto text-muted-foreground">
              COVO helps brands and creators connect, collaborate, and convert.
              Automate everything from campaign setup to reporting with your personal AI campaign manager.
            </p>
            <div className="mt-10 flex justify-center gap-4">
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
