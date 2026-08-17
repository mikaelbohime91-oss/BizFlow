'use client';

import { Button } from '@/components/ui/button';
import { Lock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface UpgradePromptProps {
  title: string;
  description: string;
  currentCount?: number;
  limit?: number | null;
  upgradePlan?: string;
}

export function UpgradePrompt({
  title,
  description,
  currentCount,
  limit,
  upgradePlan = 'Pro',
}: UpgradePromptProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-8 text-center animate-fade-in">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-accent-subtle">
        <Lock className="h-6 w-6 text-primary" />
      </div>
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>
      {limit !== null && limit !== undefined && currentCount !== undefined && (
        <p className="mt-2 text-xs text-muted-foreground">
          {currentCount}/{limit} used on your current plan
        </p>
      )}
      <Link href="/settings/subscription">
        <Button variant="gradient" className="mt-5">
          View {upgradePlan} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
