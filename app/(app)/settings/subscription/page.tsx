'use client';

import { useState } from 'react';
import { Header } from '@/components/app/header';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Check, Sparkles, Zap, Crown, Loader2, Lock, ArrowRight } from 'lucide-react';
import { useSubscription } from '@/hooks/use-subscription';
import { PLANS, PLAN_ORDER, isHigherPlan, type PlanConfig } from '@/lib/plans';
import type { Plan } from '@/lib/types';
import { formatCurrency } from '@/lib/format';
import { useAuth } from '@/components/providers/auth-provider';

const planIcons: Record<Plan, typeof Zap> = {
  FREE: Zap,
  PRO: Sparkles,
  ENTERPRISE: Crown,
};

export default function SubscriptionPage() {
  const { plan, planId, subscriptionStatus } = useSubscription();
  const { business } = useAuth();
  const currency = business?.currency || 'USD';
  const [upgradeTarget, setUpgradeTarget] = useState<PlanConfig | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutInfo, setCheckoutInfo] = useState(false);

  const openUpgrade = (target: PlanConfig) => {
    setUpgradeTarget(target);
    setCheckoutOpen(true);
    setCheckoutInfo(false);
  };

  const handleContinueToCheckout = () => {
    setCheckoutLoading(true);
    setTimeout(() => {
      setCheckoutLoading(false);
      setCheckoutInfo(true);
    }, 900);
  };

  return (
    <>
      <Header title="Settings" subtitle="Subscription & billing" />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 animate-fade-up">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Subscription</h1>
            <p className="mt-1.5 text-muted-foreground">
              Choose the plan that fits your business. Upgrade or downgrade anytime.
            </p>
          </div>

          {/* Current plan summary */}
          <div className="mb-6 rounded-xl border border-border bg-card p-5 animate-fade-up">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Current plan</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xl font-semibold">{plan.name}</span>
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                    {subscriptionStatus}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{plan.price}</span>
                <span>·</span>
                <span>{planId === 'FREE' ? 'No expiration' : 'Renews monthly'}</span>
              </div>
            </div>
          </div>

          {/* Plans grid */}
          <div className="grid grid-cols-1 gap-4 stagger md:grid-cols-3">
            {PLAN_ORDER.map((id) => {
              const p = PLANS[id];
              const Icon = planIcons[id];
              const isCurrent = id === planId;
              const canUpgrade = isHigherPlan(planId, id);
              const isDowngrade = PLAN_ORDER.indexOf(id) < PLAN_ORDER.indexOf(planId);

              return (
                <div
                  key={id}
                  className={`relative overflow-hidden rounded-xl border p-6 ${
                    id === 'PRO'
                      ? 'border-gradient bg-gradient-accent-subtle'
                      : 'border-border bg-card'
                  }`}
                >
                  {id === 'PRO' && (
                    <span className="absolute right-4 top-4 rounded-full bg-gradient-accent px-2.5 py-0.5 text-xs font-medium text-white">
                      Recommended
                    </span>
                  )}

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>

                  <h3 className="mt-4 text-lg font-semibold">{p.name}</h3>
                  <p className="mt-1 text-2xl font-semibold">{p.price}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>

                  <ul className="mt-5 space-y-2.5">
                    {p.featureLabels.map((f) => (
                      <li key={f.label} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-success shrink-0" />
                        {f.label}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6">
                    {isCurrent ? (
                      <Button variant="outline" className="w-full" disabled>
                        Current plan
                      </Button>
                    ) : canUpgrade ? (
                      <Button variant="gradient" className="w-full" onClick={() => openUpgrade(p)}>
                        Upgrade to {p.name}
                      </Button>
                    ) : isDowngrade ? (
                      <Button variant="outline" className="w-full" disabled>
                        {p.name} plan
                      </Button>
                    ) : (
                      <Button variant="outline" className="w-full" disabled>
                        {p.name} plan
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Premium feature locks */}
          <div className="mt-8 animate-fade-up">
            <h2 className="mb-4 text-lg font-semibold">Premium features</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PremiumLockCard
                title="Advanced Analytics"
                description="Unlock deeper insights into your business with revenue forecasting, cohort analysis, and sales trends."
                requiredPlan="PRO"
                currentPlan={planId}
                onUpgrade={() => openUpgrade(PLANS.PRO)}
              />
              <PremiumLockCard
                title="AI Assistant"
                description="Get AI-powered recommendations for inventory, pricing, and customer engagement."
                requiredPlan="PRO"
                currentPlan={planId}
                onUpgrade={() => openUpgrade(PLANS.PRO)}
              />
              <PremiumLockCard
                title="WhatsApp Automation"
                description="Send automated receipts, reminders, and promotions to customers via WhatsApp."
                requiredPlan="ENTERPRISE"
                currentPlan={planId}
                onUpgrade={() => openUpgrade(PLANS.ENTERPRISE)}
              />
              <PremiumLockCard
                title="Team Management"
                description="Invite team members, assign roles, and manage permissions across your workspace."
                requiredPlan="ENTERPRISE"
                currentPlan={planId}
                onUpgrade={() => openUpgrade(PLANS.ENTERPRISE)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Upgrade confirmation modal */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="sm:max-w-[460px]">
          {checkoutInfo ? (
            <div className="flex flex-col items-center py-6 text-center animate-scale-in">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
                <Lock className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Payment integration coming next</h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                We&rsquo;re finalizing our payment provider integration. You&rsquo;ll be able to
                complete this upgrade once checkout is live. Your plan has not been changed.
              </p>
              <Button variant="gradient" className="mt-6 w-full max-w-xs" onClick={() => setCheckoutOpen(false)}>
                Got it
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Upgrade to {upgradeTarget?.name}
                </DialogTitle>
                <DialogDescription>
                  Review the changes before continuing to checkout.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Current plan</p>
                    <p className="font-medium">{plan.name}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">New plan</p>
                    <p className="font-medium">{upgradeTarget?.name}</p>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Features unlocked
                  </p>
                  <ul className="space-y-1.5">
                    {upgradeTarget?.featureLabels.map((f) => (
                      <li key={f.label} className="flex items-center gap-2 text-sm">
                        <Check className="h-3.5 w-3.5 text-success shrink-0" />
                        {f.label}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
                  <span className="text-sm text-muted-foreground">Price</span>
                  <span className="text-lg font-semibold">
                    {upgradeTarget?.price === 'Custom' ? 'Custom' : formatCurrency(
                      upgradeTarget?.price ? 0 : 0,
                      currency
                    )}{' '}
                    <span className="text-sm font-normal text-muted-foreground">
                      {upgradeTarget?.price === 'Custom' ? 'Contact sales' : upgradeTarget?.price}
                    </span>
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCheckoutOpen(false)}>
                  Cancel
                </Button>
                <Button variant="gradient" onClick={handleContinueToCheckout} disabled={checkoutLoading}>
                  {checkoutLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Preparing...
                    </>
                  ) : (
                    'Continue to checkout'
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function PremiumLockCard({
  title,
  description,
  requiredPlan,
  currentPlan,
  onUpgrade,
}: {
  title: string;
  description: string;
  requiredPlan: Plan;
  currentPlan: Plan;
  onUpgrade: () => void;
}) {
  const locked = PLAN_ORDER.indexOf(currentPlan) < PLAN_ORDER.indexOf(requiredPlan);
  const Icon = planIcons[requiredPlan];

  if (!locked) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-success" />
          <h3 className="font-medium">{title}</h3>
          <span className="ml-auto rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-medium text-success">
            Included
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5">
      <div className="absolute right-0 top-0 h-20 w-20 bg-gradient-accent-subtle blur-2xl" />
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
          <h3 className="font-medium">{title}</h3>
          <span className="ml-auto flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-primary">
            <Icon className="h-3 w-3" /> {requiredPlan}
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onUpgrade}>
          Upgrade to {requiredPlan}
        </Button>
      </div>
    </div>
  );
}
