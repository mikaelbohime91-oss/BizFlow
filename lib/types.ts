export type BusinessType = 'Retail' | 'Services' | 'Restaurant' | 'Salon' | 'Other';

export type CustomerStatus = 'active' | 'new' | 'inactive';

export type PaymentMethod = 'cash' | 'mobile_money' | 'card' | 'other';

export type SaleStatus = 'completed' | 'pending' | 'refunded';

export type Plan = 'FREE' | 'PRO' | 'ENTERPRISE';

export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'trialing';

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  type: BusinessType | string;
  currency: string;
  country: string | null;
  logo_url: string | null;
  onboarded: boolean;
  plan: Plan;
  subscription_status: SubscriptionStatus;
  subscription_started_at: string | null;
  subscription_expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  business_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: CustomerStatus;
  total_spent: number;
  total_purchases: number;
  last_purchase_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number;
  cost_price: number;
  sku: string | null;
  image_url: string | null;
  stock: number;
  total_sales: number;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  business_id: string;
  customer_id: string | null;
  reference: string | null;
  subtotal: number;
  discount: number;
  total: number;
  payment_method: PaymentMethod;
  status: SaleStatus;
  sale_date: string;
  created_at: string;
  updated_at: string;
  customer?: Customer | null;
  sale_items?: SaleItem[];
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
