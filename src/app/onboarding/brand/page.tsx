'use client';

import * as React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import CovoLogo from '@/components/covo-logo';

import StepVoice from '@/components/onboarding/brand/step-voice';
import StepEssentials from '@/components/onboarding/brand/step-essentials';
import StepCommerce from '@/components/onboarding/brand/step-commerce';
import StepAudience from '@/components/onboarding/brand/step-audience';
import StepCreatorPrefs from '@/components/onboarding/brand/step-creator-prefs';
import StepCompliance from '@/components/onboarding/brand/step-compliance';
import StepBudget from '@/components/onboarding/brand/step-budget';
import StepAssets from '@/components/onboarding/brand/step-assets';
import StepRouting from '@/components/onboarding/brand/step-routing';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { populateBrandOnboardingFromVoice } from '@/ai/flows/populate-brand-onboarding';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  // Step 0: Voice
  voiceNote: z.any().optional(),
  // Step 1: Essentials
  logo: z.any().optional(),
  domain: z.string().optional(),
  legalName: z.string().optional(),
  industry: z.array(z.string()).default([]),
  regions: z.array(z.string()).default([]),
  sizeBand: z.string().optional(),
  goals: z.array(z.string()).default([]),
  // Step 2: Commerce
  shopPlatform: z.array(z.string()).default([]),
  canShip: z.boolean().default(false),
  canCodes: z.boolean().default(false),
  useAutoUtm: z.boolean().default(true),
  // Step 3: Audience
  personas: z.array(z.string()).default([]),
  ageRange: z.array(z.number()).default([18, 35]),
  targetGeos: z.array(z.string()).default([]),
  valueProps: z.array(z.string()).default([]),
  tone: z.array(z.string()).default([]),
  // Step 4: Creator Preferences
  tiers: z.array(z.string()).default([]),
  platforms: z.array(z.string()).default([]),
  formats: z.array(z.string()).default([]),
  aesthetics: z.array(z.string()).default([]),
  noTopics: z.array(z.string()).default([]),
  diversity: z.array(z.string()).default([]),
  // Step 5: Compliance
  needsPreApproval: z.boolean().default(false),
  whitelisting: z.boolean().default(false),
  rights: z.string().optional(),
  guidelines: z.any().optional(),
  preGoLiveReview: z.boolean().default(true),
  // Step 6: Budget
  monthlyBudget: z.number().optional(),
  compMix: z.array(z.string()).default([]),
  targetCpa: z.number().optional(),
  startWindow: z.string().optional(),
  // Step 7: Assets
  socials: z.object({
    instagram: z.string().optional(),
    tiktok: z.string().optional(),
  }).optional(),
  creatives: z.array(z.any()).default([]),
  topSkus: z.array(z.string()).default([]),
  // Step 8: Routing
  role: z.string().optional(),
  approver: z.string().optional(),
  notifications: z.array(z.string()).default([]),
});

export type BrandOnboardingForm = z.infer<typeof formSchema>;

const steps = [
  { id: 'voice', title: 'Tell Us About Your Brand', component: StepVoice },
  { id: 'essentials', title: 'Essentials', component: StepEssentials },
  { id: 'commerce', title: 'Commerce & Tracking', component: StepCommerce },
  { id: 'audience', title: 'Audience & Positioning', component: StepAudience },
  { id: 'creator-prefs', title: 'Creator Preferences', component: StepCreatorPrefs },
  { id: 'compliance', title: 'Compliance & Approvals', component: StepCompliance },
  { id: 'budget', title: 'Budget & Incentives', component: StepBudget },
  { id: 'assets', title: 'Proof & Assets', component: StepAssets },
  { id: 'routing', title: 'Contact & Routing', component: StepRouting },
];

export default function BrandOnboardingPage() {
  const [currentStep, setCurrentStep] = React.useState(0);
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isPopulating, setIsPopulating] = React.useState(false);

  const methods = useForm<BrandOnboardingForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      industry: [],
      regions: [],
      goals: [],
      shopPlatform: [],
      canShip: false,
      canCodes: false,
      useAutoUtm: true,
      personas: [],
      ageRange: [18, 35],
      targetGeos: [],
      valueProps: [],
      tone: [],
      tiers: [],
      platforms: [],
      formats: [],
      aesthetics: [],
      noTopics: [],
      diversity: [],
      needsPreApproval: false,
      whitelisting: false,
      preGoLiveReview: true,
      compMix: [],
      creatives: [],
      topSkus: [],
      notifications: [],
    },
  });

  const { reset } = methods;

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/signup?type=brand');
    }
  }, [user, isUserLoading, router]);

  const handleVoiceSubmit = async (audioDataUri: string) => {
    setIsPopulating(true);
    toast({
      title: 'AI is at work!',
      description: 'Analyzing your voice note to populate your profile...',
    });
    try {
      const result = await populateBrandOnboardingFromVoice({ voiceNote: audioDataUri });
      if (result) {
        // We need to keep some values from the form, like the voice note itself.
        const currentValues = methods.getValues();
        reset({ ...currentValues, ...result });
        toast({
          title: 'Profile populated!',
          description: 'Your onboarding form has been pre-filled. Please review.',
        });
        setCurrentStep(currentStep + 1);
      }
    } catch (error) {
      console.error("Failed to populate from voice:", error);
      toast({
        variant: 'destructive',
        title: 'AI Population Failed',
        description: 'Could not process the voice note. Please proceed manually.',
      });
      setCurrentStep(currentStep + 1); // Move to next step even on failure
    } finally {
      setIsPopulating(false);
    }
  }

  const nextStep = () => {
    if (currentStep === 0) {
      const voiceNote = methods.getValues('voiceNote');
      if (voiceNote) {
        handleVoiceSubmit(voiceNote);
      } else {
        toast({
          variant: 'destructive',
          title: 'No Voice Note',
          description: 'Please record a voice note to proceed.',
        });
      }
      return;
    }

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

  const onSubmit = (data: BrandOnboardingForm) => {
    console.log('Form data submitted:', data);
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
            <Button variant="ghost" onClick={prevStep} disabled={currentStep === 0 || isPopulating}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Previous
            </Button>
            <div className="text-center">
              <p className="font-bold text-lg">{steps[currentStep].title}</p>
            </div>
            <Button onClick={nextStep} disabled={isPopulating}>
              {isPopulating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {currentStep === 0 ? 'Analyze & Continue' : currentStep === steps.length - 1 ? 'Finish & Go To Dashboard' : 'Next'}
              {currentStep !== 0 && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </div>
        </footer>
      </div>
    </FormProvider>
  );
}
