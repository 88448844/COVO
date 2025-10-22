'use client';

import * as React from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

interface ChipToggleGroupProps {
  options: { label: string; value: string }[];
  value: string[];
  onChange: (value: string[]) => void;
  type?: 'single' | 'multiple';
  className?: string;
}

export function ChipToggleGroup({
  options,
  value,
  onChange,
  type = 'multiple',
  className,
}: ChipToggleGroupProps) {
  return (
    <ToggleGroup
      type={type}
      variant="outline"
      value={value}
      onValueChange={onChange}
      className={cn('flex flex-wrap justify-start gap-2', className)}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="rounded-full data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
