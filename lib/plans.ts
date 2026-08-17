import type { Plan } from '@/lib/types';

export interface PlanConfig {
  id: Plan;
  name: string;
  price: string;
  description: string;
  limits: {
    customers: number | null; // null = unlimited
    products: number | null;
    salesPerMonth: number | null;
  };
  features: {
    advancedAnalytics: boolean;
    aiFeatures: boolean;
    whatsappAutomation: boolean;
    teamManagement: boolean;
    prioritySupport: boolean;
  };
  featureLabels: { label: string; key: keyof PlanConfig['features'] }[];
}

export const PLANS: Record<Plan, PlanConfig> = {
  FREE: {
    id: 'FREE',
    name: 'Free',
    price: '$0',
    description: 'Everything you need to get started',
    limits: {
      customers: 100,
      products: 50,
      salesPerMonth: 100,
    },
    features: {
      advancedAnalytics: false,
      aiFeatures: false,
      whatsappAutomation: false,
      teamManagement: false,
      prioritySupport: false,
    },
    featureLabels: [
      { label: 'Up to 100 customers', key: 'advancedAnalytics' },
      { label: 'Up to 50 products', key: 'advancedAnalytics' },
      { label: 'Up to 100 sales/month', key: 'advancedAnalytics' },
      { label: 'Basic dashboard', key: 'advancedAnalytics' },
      { label: 'Sales tracking', key: 'advancedAnalytics' },
    ],
  },
  PRO: {
    id: 'PRO',
    name: 'Pro',
    price: '$29/mo',
    description: 'For growing businesses that need more',
    limits: {
      customers: null,
      products: null,
      salesPerMonth: null,
    },
    features: {
      advancedAnalytics: true,
      aiFeatures: true,
      whatsappAutomation: false,
      teamManagement: false,
      prioritySupport: false,
    },
    featureLabels: [
      { label: 'Unlimited customers & products', key: 'advancedAnalytics' },
      { label: 'Unlimited sales', key: 'advancedAnalytics' },
      { label: 'Advanced analytics', key: 'advancedAnalytics' },
      { label: 'Inventory management', key: 'advancedAnalytics' },
      { label: 'Invoice generation', key: 'advancedAnalytics' },
      { label: 'AI assistant', key: 'aiFeatures' },
    ],
  },
  ENTERPRISE: {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: 'Custom',
    description: 'For large teams and operations',
    limits: {
      customers: null,
      products: null,
      salesPerMonth: null,
    },
    features: {
      advancedAnalytics: true,
      aiFeatures: true,
      whatsappAutomation: true,
      teamManagement: true,
      prioritySupport: true,
    },
    featureLabels: [
      { label: 'Everything in Pro', key: 'advancedAnalytics' },
      { label: 'Team management', key: 'teamManagement' },
      { label: 'API access', key: 'teamManagement' },
      { label: 'WhatsApp automation', key: 'whatsappAutomation' },
      { label: 'Priority support', key: 'prioritySupport' },
    ],
  },
};

export const PLAN_ORDER: Plan[] = ['FREE', 'PRO', 'ENTERPRISE'];

export function getPlan(plan: string | undefined | null): PlanConfig {
  if (plan && plan in PLANS) return PLANS[plan as Plan];
  return PLANS.FREE;
}

export function isHigherPlan(current: Plan, target: Plan): boolean {
  return PLAN_ORDER.indexOf(target) > PLAN_ORDER.indexOf(current);
}
