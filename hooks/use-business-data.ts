'use client';

import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import { useCallback, useEffect, useState } from 'react';
import type { Customer, Product, Sale, SaleItem } from '@/lib/types';

export function useBusinessData() {
  const { business } = useAuth();
  const businessId = business?.id;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<(Sale & { sale_items?: SaleItem[]; customer?: Customer | null })[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);

    const [customersRes, productsRes, salesRes] = await Promise.all([
      supabase.from('customers').select('*').eq('business_id', businessId).order('created_at', { ascending: false }),
      supabase.from('products').select('*').eq('business_id', businessId).order('created_at', { ascending: false }),
      supabase
        .from('sales')
        .select('*, customer:customers(*), sale_items:sale_items(*)')
        .eq('business_id', businessId)
        .order('sale_date', { ascending: false }),
    ]);

    setCustomers(customersRes.data as Customer[] || []);
    setProducts(productsRes.data as Product[] || []);
    setSales(salesRes.data as any || []);
    setLoading(false);
  }, [businessId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return { customers, products, sales, loading, refresh: loadAll };
}
