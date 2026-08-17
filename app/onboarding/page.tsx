'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles,
  CheckCircle2,
  Store,
  CreditCard,
  Globe,
  Rocket,
} from 'lucide-react';
import type { BusinessType } from '@/lib/types';
import { cn } from '@/lib/utils';

const businessTypes: { value: BusinessType; label: string; desc: string }[] = [
  { value: 'Retail', label: 'Retail', desc: 'Physical or online store' },
  { value: 'Services', label: 'Services', desc: 'Professional services' },
  { value: 'Restaurant', label: 'Restaurant', desc: 'Food & beverage' },
  { value: 'Salon', label: 'Salon', desc: 'Beauty & wellness' },
  { value: 'Other', label: 'Other', desc: 'Something else' },
];

const currencies = [
  { code: 'USD', label: 'USD — US Dollar', symbol: '$' },
  { code: 'EUR', label: 'EUR — Euro', symbol: '€' },
  { code: 'GBP', label: 'GBP — British Pound', symbol: '£' },
  { code: 'GHS', label: 'GHS — Ghanaian Cedi', symbol: '₵' },
  { code: 'NGN', label: 'NGN — Nigerian Naira', symbol: '₦' },
  { code: 'KES', label: 'KES — Kenyan Shilling', symbol: 'KSh' },
  { code: 'ZAR', label: 'ZAR — South African Rand', symbol: 'R' },
  { code: 'XOF', label: 'XOF — West African CFA', symbol: 'CFA' },
];

const countries = [
  'United States', 'United Kingdom', 'France', 'Germany',
  'Ghana', 'Nigeria', 'Kenya', 'South Africa', 'Ivory Coast',
  'Senegal', 'Canada', 'Other',
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, business, loading, refreshBusiness } = useAuth();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [type, setType] = useState<BusinessType>('Retail');
  const [currency, setCurrency] = useState('USD');
  const [country, setCountry] = useState('United States');

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (business?.onboarded) {
      router.replace('/dashboard');
    }
    if (business) {
      setName(business.name || '');
      setType((business.type as BusinessType) || 'Retail');
      setCurrency(business.currency || 'USD');
      setCountry(business.country || 'United States');
    }
    if (user && !business) {
      // Pre-fill name from profile
      setName('');
    }
  }, [user, business, loading, router]);

  const completeOnboarding = async () => {
    if (!user) return;
    if (!name.trim()) {
      toast.error('Business name required', { description: 'Please enter your business name.' });
      return;
    }

    setSubmitting(true);

    try {
      if (business) {
        // Update existing
        const { error } = await supabase
          .from('businesses')
          .update({ name: name.trim(), type, currency, country, onboarded: true })
          .eq('id', business.id);
        if (error) throw error;
      } else {
        // Create new
        const { error } = await supabase.from('businesses').insert({
          owner_id: user.id,
          name: name.trim(),
          type,
          currency,
          country,
          onboarded: true,
        });
        if (error) throw error;
      }

      await refreshBusiness();
      toast.success('Welcome to BizFlow', { description: 'Your workspace is ready.' });
      router.push('/dashboard');
    } catch (err) {
      toast.error('Setup failed', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const steps = ['Welcome', 'Your business', 'Ready'];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-accent/10 blur-[100px]" />
        <div className="absolute inset-0 bg-grid opacity-20" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-12">
        {/* Logo */}
        <div className="mb-10 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-accent shadow-lg shadow-primary/30">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 4h16v4H4zM4 10h10v4H4zM4 16h16v4H4z" fill="white" />
            </svg>
          </div>
          <span className="text-xl font-semibold tracking-tight">BizFlow</span>
        </div>

        {/* Progress indicator */}
        <div className="mb-10 flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-all duration-300',
                  i < step && 'bg-gradient-accent text-white',
                  i === step && 'bg-gradient-accent text-white ring-4 ring-primary/20',
                  i > step && 'border border-border bg-card text-muted-foreground'
                )}
              >
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    'h-px w-8 transition-colors duration-300',
                    i < step ? 'bg-primary' : 'bg-border'
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <div className="w-full max-w-md">
          {step === 0 && (
            <div className="animate-fade-up text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-accent-subtle">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-3xl font-semibold tracking-tight">Welcome to BizFlow</h1>
              <p className="mt-4 text-muted-foreground">
                Let&apos;s set up your workspace. It takes less than a minute, and you&apos;ll be
                ready to start managing your business.
              </p>
              <Button
                variant="gradient"
                size="lg"
                className="mt-8 w-full"
                onClick={() => setStep(1)}
              >
                Get started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="animate-fade-up">
              <div className="mb-8 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Tell us about your business</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  This helps us personalize your experience.
                </p>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label>Business name</Label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aura Boutique"
                      className="h-11 pl-10"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Business type</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {businessTypes.map((t) => (
                      <button
                        key={t.value}
                        onClick={() => setType(t.value)}
                        className={cn(
                          'rounded-xl border p-3 text-left transition-all',
                          type === t.value
                            ? 'border-primary bg-primary/10 ring-1 ring-primary'
                            : 'border-border bg-card hover:border-muted-foreground/30'
                        )}
                      >
                        <p className="text-sm font-medium">{t.label}</p>
                        <p className="text-xs text-muted-foreground">{t.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="h-11">
                        <CreditCard className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Country</Label>
                    <Select value={country} onValueChange={setCountry}>
                      <SelectTrigger className="h-11">
                        <Globe className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <Button variant="outline" size="lg" onClick={() => setStep(0)}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button
                  variant="gradient"
                  size="lg"
                  className="flex-1"
                  onClick={() => setStep(2)}
                  disabled={!name.trim()}
                >
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-up text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-accent shadow-lg shadow-primary/30 animate-pulse-glow">
                <Rocket className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-semibold tracking-tight">You&apos;re ready</h1>
              <p className="mt-4 text-muted-foreground">
                Your BizFlow workspace is configured and ready to go.
              </p>

              <div className="mt-8 space-y-3 rounded-2xl border border-border bg-card p-6 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Business</span>
                  <span className="text-sm font-medium">{name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Type</span>
                  <span className="text-sm font-medium">{type}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Currency</span>
                  <span className="text-sm font-medium">{currency}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Country</span>
                  <span className="text-sm font-medium">{country}</span>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <Button variant="outline" size="lg" onClick={() => setStep(1)}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button
                  variant="gradient"
                  size="lg"
                  className="flex-1"
                  onClick={completeOnboarding}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Setting up...
                    </>
                  ) : (
                    <>
                      Enter BizFlow <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
