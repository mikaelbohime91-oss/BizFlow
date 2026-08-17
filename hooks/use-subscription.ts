'use client';

import { useAuth } from '@/components/providers/auth-provider';
import { getPlan, type PlanConfig } from '@/lib/plans';
import type { Plan } from '@/lib/types';

export function useSubscription() {
  const { business } = useAuth();
  const plan = getPlan(business?.plan);

  return {
    plan,
    planId: plan.id as Plan,
    subscriptionStatus: business?.subscription_status || 'active',
    subscriptionStartedAt: business?.subscription_started_at || null,
    subscriptionExpiresAt: business?.subscription_expires_at || null,
  };
}

export function hasPlan(minPlan: Plan): boolean {
  const { planId } = useSubscription();
  const order: Plan[] = ['FREE', 'PRO', 'ENTERPRISE'];
  return order.indexOf(planId) >= order.indexOf(minPlan);
}

export function canUseFeature(feature: keyof PlanConfig['features']): boolean {
  const { plan } = useSubscription();
  return plan.features[feature];
}

export type LimitType = 'customers' | 'products' | 'salesPerMonth';

export interface LimitCheck {
  exceeded: boolean;
  current: number;
  limit: number | null;
}

export function checkLimit(
  type: LimitType,
  plan: PlanConfig,
  counts: { customers: number; products: number; salesThisMonth: number }
): LimitCheck {
  const limit = plan.limits[type];
  if (limit === null) return { exceeded: false, current: 0, limit: null };

  let current = 0;
  if (type === 'customers') current = counts.customers;
  if (type === 'products') current = counts.products;
  if (type === 'salesPerMonth') current = counts.salesThisMonth;

  return { exceeded: current >= limit, current, limit };
}
