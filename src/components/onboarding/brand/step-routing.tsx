'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const roles = [
  { label: 'Founder', value: 'founder' },
  { label: 'Brand Manager', value: 'brand_manager' },
  { label: 'Growth/Marketing', value: 'growth' },
  { label: 'Agency', value: 'agency' },
];

const approvers = [
  { label: 'Me', value: 'me' },
  { label: 'Someone else', value: 'someone_else' },
];

const notifications = [
  { label: 'Email', value: 'email' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'Slack', value: 'slack' },
];

export default function StepRouting() {
  const { control } = useFormContext();

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Contact & Routing</CardTitle>
          <CardDescription>Who should we talk to and when?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Who are you?</FormLabel>
                <FormControl>
                  <ChipToggleGroup
                    type="single"
                    options={roles}
                    value={field.value ? [field.value] : []}
                    onChange={(val) => field.onChange(val[0] || '')}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="approver"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Who signs off on collaborations?</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex space-x-4"
                  >
                    {approvers.map(option => (
                      <FormItem key={option.value} className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value={option.value} />
                        </FormControl>
                        <FormLabel className="font-normal">{option.label}</FormLabel>
                      </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="notifications"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Preferred updates</FormLabel>
                <FormControl>
                  <ChipToggleGroup
                    type="multiple"
                    options={notifications}
                    value={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
