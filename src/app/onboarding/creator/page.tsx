
'use client';

import * as React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import CovoLogo from '@/components/covo-logo';

import StepIdentity from '@/components/onboarding/creator/step-identity';
import StepSocials from '@/components/onboarding/creator/step-socials';
import StepNiche from '@/components/onboarding/creator/step-niche';
import StepPerformance from '@/components/onboarding/creator/step-performance';
import StepCommercials from '@/components/onboarding/creator/step-commercials';
import StepOperations from '@/components/onboarding/creator/step-operations';
import StepCompliance from '@/components/onboarding/creator/step-compliance';
import { useUser } from '@/firebase';

const formSchema = z.object({
  // Step 1: Identity
  displayName: z.string().optional(),
  avatarUrl: z.string().optional(),
  region: z.object({ country: z.string(), city: z.string() }).optional(),
  languages: z.array(z.string()).default([]),
  capacityPerWeek: z.string().optional(),
  workType: z.string().optional(),
  // Step 2: Socials
  socials: z.array(z.object({
    platform: z.string(),
    handle: z.string(),
    link: z.string().url(),
    stats: z.any().optional(),
  })).default([]),
  // Step 3: Niche & Content
  niches: z.array(z.string()).default([]),
  subNiches: z.array(z.string()).default([]),
  formats: z.array(z.string()).default([]),
  aesthetic: z.array(z.string()).default([]),
  tone: z.array(z.string()).default([]),
  // Step 4: Performance
  // Data is auto-pulled, so just confirmation might be needed.
  // We'll represent this as a simple boolean for now.
  performanceConfirmed: z.boolean().default(false),
  // Step 5: Commercials
  compensation: z.array(z.string()).default([]),
  rateBands: z.object({
    post: z.array(z.number()).optional(),
    short: z.array(z.number()).optional(),
    whitelist: z.array(z.number()).optional(),
  }).optional(),
  rights: z.array(z.string()).default([]),
  linksAndCodes: z.boolean().default(false),
  // Step 6: Operations
  contactMethod: z.array(z.string()).default([]),
  turnaround: z.string().optional(),
  equipment: z.array(z.string()).default([]),
  hardNos: z.array(z.string()).default([]),
  portfolio: z.array(z.any()).default([]),
  voiceNote: z.any().optional(),
  // Step 7: Compliance
  verificationId: z.any().optional(),
  autoDisclose: z.boolean().default(true),
  dataConsent: z.boolean().default(false),
});


type CreatorOnboardingForm = z.infer<typeof formSchema>;

const steps = [
  { id: 'identity', title: 'Identity & Basics', component: StepIdentity },
  { id: 'socials', title: 'Social Links', component: StepSocials },
  { id: 'niche', title: 'Niche & Content Style', component: StepNiche },
  { id: 'performance', title: 'Performance & Audience', component: StepPerformance },
  { id: 'commercials', title: 'Commercials & Rights', component: StepCommercials },
  { id: 'operations', title: 'Operations & Safety', component: StepOperations },
  { id: 'compliance', title: 'Compliance & Identity', component: StepCompliance },
];

export default function CreatorOnboardingPage() {
  const [currentStep, setCurrentStep] = React.useState(0);
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  
  const methods = useForm<CreatorOnboardingForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      languages: [],
      socials: [],
      niches: [],
      subNiches: [],
      formats: [],
      aesthetic: [],
      tone: [],
      compensation: [],
      rights: [],
      contactMethod: [],
      equipment: [],
      hardNos: [],
      portfolio: [],
      autoDisclose: true,
      rateBands: {
        post: [200, 500],
        short: [150, 300],
        whitelist: [300, 800],
      }
    },
  });
  
  React.useEffect(() => {
    if (!isUserLoading && !user) {
      // Redirect to signup if not logged in
      router.replace('/signup?type=creator');
    }
  }, [user, isUserLoading, router]);


  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      methods.handleSubmit(onSubmit)();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: CreatorOnboardingForm) => {
    console.log('Creator form data submitted:', data);
    // Here you would save data to Firestore
    router.push('/dashboard');
  };

  const ActiveStepComponent = steps[currentStep].component;

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <FormProvider {...methods}>
      <div className="flex flex-col min-h-screen bg-background">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b">
          <div className="container flex h-16 items-center">
            <CovoLogo />
            <div className="flex-1 px-8">
              <ProgressBar currentStep={currentStep + 1} totalSteps={steps.length} />
            </div>
            <div className="w-24 text-sm text-muted-foreground text-right">
              Step {currentStep + 1} of {steps.length}
            </div>
          </div>
        </header>

        <main className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="flex-1"
            >
              <ActiveStepComponent />
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="sticky bottom-0 z-40 bg-background/80 backdrop-blur-lg border-t">
          <div className="container flex h-20 items-center justify-between">
            <Button variant="ghost" onClick={prevStep} disabled={currentStep === 0}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Previous
            </Button>
            <div className="text-center">
              <p className="font-bold text-lg">{steps[currentStep].title}</p>
            </div>
            <Button onClick={nextStep}>
              {currentStep === steps.length - 1 ? 'Finish & Go To Dashboard' : 'Next'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </footer>
      </div>
    </FormProvider>
  );
}
