'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import { useBusinessData } from '@/hooks/use-business-data';
import { toast } from 'sonner';

export function DemoDataSeeder({ children }: { children: React.ReactNode }) {
  const { business, user } = useAuth();
  const { products, sales, refresh } = useBusinessData();
  const seeded = useRef(false);

  useEffect(() => {
    if (seeded.current || !business || !user) return;

    // Only seed if the business has no products AND no sales (fresh workspace)
    if (products.length > 0 || sales.length > 0) return;

    seeded.current = true;
    (async () => {
      try {
        await seedDemoData(business.id, business.currency || 'USD');
        await refresh();
        toast.success('Demo data loaded', {
          description: 'We added sample customers, products, and sales so you can explore.',
        });
      } catch (err) {
        console.error('Demo seed failed', err);
      }
    })();
  }, [business, user, products, sales, refresh]);

  return <>{children}</>;
}

async function seedDemoData(businessId: string, currency: string) {
  // ---- Customers ----
  const customers = [
    { name: 'Jean Kouassi', email: 'jean.kouassi@email.com', phone: '+225 07 12 34 56', status: 'active', notes: 'Regular customer, prefers mobile money.' },
    { name: 'Sarah Amponsah', email: 'sarah.amp@email.com', phone: '+233 24 555 0123', status: 'active', notes: 'Bulk buyer, monthly orders.' },
    { name: 'David Mensah', email: 'd.mensah@email.com', phone: '+233 20 998 1122', status: 'new', notes: 'Referred by Sarah.' },
    { name: 'Aminata Traoré', email: 'aminata.t@email.com', phone: '+225 05 77 88 99', status: 'active', notes: 'Loyal customer since 2023.' },
    { name: 'Michael Okafor', email: 'm.okafor@email.com', phone: '+234 803 123 4567', status: 'active', notes: 'Business account.' },
    { name: 'Fatou Ndiaye', email: 'fatou.ndiaye@email.com', phone: '+221 77 123 45 67', status: 'new', notes: 'Found us on Instagram.' },
    { name: 'Kwame Boateng', email: 'k.boateng@email.com', phone: '+233 27 445 7788', status: 'inactive', notes: "Hasn't purchased in 3 months." },
    { name: 'Grace Mwangi', email: 'grace.m@email.com', phone: '+254 712 345 678', status: 'active', notes: 'Weekly orders.' },
    { name: 'Olivier Konan', email: 'o.konan@email.com', phone: '+225 01 22 33 44', status: 'new', notes: '' },
    { name: 'Linda Appiah', email: 'linda.a@email.com', phone: '+233 55 667 8899', status: 'active', notes: 'VIP customer.' },
  ];

  const customerRows = customers.map((c) => ({
    business_id: businessId,
    name: c.name,
    email: c.email,
    phone: c.phone,
    status: c.status,
    notes: c.notes,
  }));

  const { data: insertedCustomers, error: custErr } = await supabase
    .from('customers')
    .insert(customerRows)
    .select();

  if (custErr) throw custErr;

  // ---- Products ----
  const products = [
    { name: 'Wireless Bluetooth Headphones', description: 'Premium over-ear headphones with noise cancellation.', category: 'Electronics', price: 89.99, cost_price: 45, sku: 'AUD-001', stock: 24, image_url: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Smart Watch Pro', description: 'Fitness tracking, notifications, and 7-day battery.', category: 'Electronics', price: 149.99, cost_price: 78, sku: 'WCH-002', stock: 15, image_url: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Aroma Coffee Beans 1kg', description: 'Single-origin Arabica, medium roast.', category: 'Food & Beverage', price: 24.50, cost_price: 12, sku: 'BEV-003', stock: 60, image_url: 'https://images.pexels.com/photos/4109743/pexels-photo-4109743.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Leather Wallet', description: 'Handcrafted full-grain leather wallet.', category: 'Accessories', price: 39.99, cost_price: 15, sku: 'ACC-004', stock: 32, image_url: 'https://images.pexels.com/photos/2079246/pexels-photo-2079246.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Ceramic Mug Set', description: 'Set of 4 minimalist ceramic mugs.', category: 'Home', price: 29.99, cost_price: 11, sku: 'HOM-005', stock: 40, image_url: 'https://images.pexels.com/photos/2512873/pexels-photo-2512873.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Organic Face Serum', description: 'Vitamin C brightening serum, 30ml.', category: 'Beauty', price: 34.99, cost_price: 9, sku: 'BTY-006', stock: 28, image_url: 'https://images.pexels.com/photos/3737599/pexels-photo-3737599.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Bamboo Desk Organizer', description: 'Eco-friendly desktop storage solution.', category: 'Home', price: 45.00, cost_price: 18, sku: 'HOM-007', stock: 18, image_url: 'https://images.pexels.com/photos/4059703/pexels-photo-4059703.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Premium Notebook A5', description: 'Hardcover dotted notebook, 240 pages.', category: 'Stationery', price: 18.99, cost_price: 5, sku: 'STA-008', stock: 75, image_url: 'https://images.pexels.com/photos/6362465/pexels-photo-6362465.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'USB-C Fast Charger', description: '65W GaN charger with 4 ports.', category: 'Electronics', price: 54.99, cost_price: 22, sku: 'AUD-009', stock: 22, image_url: 'https://images.pexels.com/photos/4526435/pexels-photo-4526435.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { name: 'Scented Soy Candle', description: 'Hand-poured lavender vanilla candle.', category: 'Home', price: 22.00, cost_price: 7, sku: 'HOM-010', stock: 45, image_url: 'https://images.pexels.com/photos/3270223/pexels-photo-3270223.jpeg?auto=compress&cs=tinysrgb&w=600' },
  ];

  const productRows = products.map((p) => ({ ...p, business_id: businessId }));
  const { data: insertedProducts, error: prodErr } = await supabase
    .from('products')
    .insert(productRows)
    .select();

  if (prodErr) throw prodErr;

  // ---- Sales (generate ~80 sales across 90 days) ----
  const paymentMethods = ['cash', 'mobile_money', 'card', 'other'];
  const productIds = insertedProducts.map((p) => p.id);
  const customerIds = insertedCustomers.map((c) => c.id);
  const customerNames = Object.fromEntries(insertedCustomers.map((c) => [c.id, c.name]));
  const productMap = Object.fromEntries(insertedProducts.map((p) => [p.id, p]));

  const salesToInsert: any[] = [];
  const itemsToInsert: any[] = [];

  const now = new Date();
  let refCounter = 1;

  for (let i = 0; i < 90; i++) {
    // Probability of sales decreases further back in time
    const daysAgo = i;
    const baseProb = daysAgo < 30 ? 0.85 : daysAgo < 60 ? 0.6 : 0.4;
    const numSales = Math.random() < baseProb ? (Math.random() < 0.3 ? 2 : 1) : 0;

    for (let j = 0; j < numSales; j++) {
      const saleDate = new Date(now);
      saleDate.setDate(saleDate.getDate() - daysAgo);
      saleDate.setHours(9 + Math.floor(Math.random() * 11), Math.floor(Math.random() * 60), 0, 0);

      // 70% chance to attach a customer
      const hasCustomer = Math.random() < 0.7;
      const customerId = hasCustomer ? customerIds[Math.floor(Math.random() * customerIds.length)] : null;

      // 1-3 items per sale
      const itemCount = 1 + Math.floor(Math.random() * 3);
      const chosenProductIds: string[] = [];
      for (let k = 0; k < itemCount; k++) {
        const pid = productIds[Math.floor(Math.random() * productIds.length)];
        if (!chosenProductIds.includes(pid)) chosenProductIds.push(pid);
      }

      let subtotal = 0;
      const items: any[] = [];
      for (const pid of chosenProductIds) {
        const qty = 1 + Math.floor(Math.random() * 3);
        const price = Number(productMap[pid].price);
        const itemSub = qty * price;
        subtotal += itemSub;
        items.push({
          product_id: pid,
          product_name: productMap[pid].name,
          quantity: qty,
          unit_price: price,
          subtotal: itemSub,
        });
      }

      const discount = Math.random() < 0.15 ? Math.round(subtotal * 0.05 * 100) / 100 : 0;
      const total = subtotal - discount;
      const payment = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const reference = `SAL-${String(refCounter++).padStart(4, '0')}`;

      const saleRow = {
        business_id: businessId,
        customer_id: customerId,
        reference,
        subtotal,
        discount,
        total,
        payment_method: payment,
        status: 'completed',
        sale_date: saleDate.toISOString(),
      };
      salesToInsert.push(saleRow);
      // Stash items keyed by reference for later matching
      items.forEach((it) => itemsToInsert.push({ ...it, _ref: reference }));
    }
  }

  const { data: insertedSales, error: salesErr } = await supabase
    .from('sales')
    .insert(salesToInsert)
    .select();

  if (salesErr) throw salesErr;

  // Map references to sale IDs and insert items
  const refToSaleId = Object.fromEntries(insertedSales.map((s) => [s.reference, s.id]));
  const finalItems = itemsToInsert.map(({ _ref, ...rest }) => ({
    ...rest,
    sale_id: refToSaleId[_ref],
  }));

  const { error: itemsErr } = await supabase.from('sale_items').insert(finalItems);
  if (itemsErr) throw itemsErr;

  // ---- Update product total_sales ----
  for (const product of insertedProducts) {
    const soldCount = finalItems
      .filter((it) => it.product_id === product.id)
      .reduce((sum, it) => sum + it.quantity, 0);
    if (soldCount > 0) {
      const newStock = Math.max(0, product.stock - Math.min(soldCount, product.stock));
      await supabase
        .from('products')
        .update({ total_sales: soldCount, stock: newStock })
        .eq('id', product.id);
    }
  }

  // ---- Update customer stats ----
  for (const customer of insertedCustomers) {
    const custSales = insertedSales.filter((s) => s.customer_id === customer.id);
    if (custSales.length > 0) {
      const totalSpent = custSales.reduce((sum, s) => sum + Number(s.total), 0);
      const lastPurchase = custSales
        .map((s) => new Date(s.sale_date).getTime())
        .sort((a, b) => b - a)[0];
      await supabase
        .from('customers')
        .update({
          total_spent: totalSpent,
          total_purchases: custSales.length,
          last_purchase_at: new Date(lastPurchase).toISOString(),
          status: 'active',
        })
        .eq('id', customer.id);
    }
  }
}
