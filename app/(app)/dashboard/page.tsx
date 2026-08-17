'use client';

import { useMemo } from 'react';
import { Header } from '@/components/app/header';
import { KpiCard } from '@/components/app/kpi-card';
import { RevenueChart } from '@/components/app/revenue-chart';
import { StatusBadge, PaymentBadge } from '@/components/app/status-badge';
import { useAuth } from '@/components/providers/auth-provider';
import { useBusinessData } from '@/hooks/use-business-data';
import { formatCurrency, formatDate, timeAgo, initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingCart,
  Users,
  Receipt,
  ArrowUpRight,
  Package,
  TrendingUp,
  Calendar,
} from 'lucide-react';

export default function DashboardPage() {
  const { business } = useAuth();
  const { sales, products, customers, loading } = useBusinessData();
  const currency = business?.currency || 'USD';

  const stats = useMemo(() => {
    const now = new Date();
    const periodStart = new Date(now);
    periodStart.setDate(periodStart.getDate() - 30);
    const prevStart = new Date(now);
    prevStart.setDate(prevStart.getDate() - 60);

    const periodSales = sales.filter(
      (s) => s.status !== 'refunded' && new Date(s.sale_date) >= periodStart
    );
    const prevSales = sales.filter(
      (s) =>
        s.status !== 'refunded' &&
        new Date(s.sale_date) >= prevStart &&
        new Date(s.sale_date) < periodStart
    );

    const revenue = periodSales.reduce((s, sale) => s + Number(sale.total), 0);
    const prevRevenue = prevSales.reduce((s, sale) => s + Number(sale.total), 0);
    const salesCount = periodSales.length;
    const prevSalesCount = prevSales.length;

    // Active customers (last 30 days)
    const activeCustomerIds = new Set(periodSales.map((s) => s.customer_id).filter(Boolean));
    const activeCustomers = activeCustomerIds.size;
    const prevActiveCustomerIds = new Set(prevSales.map((s) => s.customer_id).filter(Boolean));
    const prevActiveCustomers = prevActiveCustomerIds.size;

    const avgOrder = salesCount > 0 ? revenue / salesCount : 0;
    const prevAvgOrder = prevSalesCount > 0 ? prevRevenue / prevSalesCount : 0;

    // Trend data for sparklines (last 7 days)
    const trendBuckets: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const dayRevenue = sales
        .filter((s) => {
          const sd = new Date(s.sale_date);
          return sd >= d && sd < next && s.status !== 'refunded';
        })
        .reduce((sum, s) => sum + Number(s.total), 0);
      trendBuckets.push(dayRevenue);
    }

    const salesTrend = trendBuckets.map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      return sales.filter((s) => {
        const sd = new Date(s.sale_date);
        return sd >= d && sd < next;
      }).length;
    });

    return {
      revenue,
      prevRevenue,
      salesCount,
      prevSalesCount,
      activeCustomers,
      prevActiveCustomers,
      avgOrder,
      prevAvgOrder,
      revenueTrend: trendBuckets,
      salesTrend,
    };
  }, [sales]);

  const recentSales = sales.slice(0, 6);

  const topProducts = useMemo(() => {
    const productMap = new Map<string, { name: string; count: number; revenue: number; image_url?: string | null }>();
    for (const sale of sales) {
      if (sale.status === 'refunded' || !sale.sale_items) continue;
      for (const item of sale.sale_items) {
        const existing = productMap.get(item.product_name) || {
          name: item.product_name,
          count: 0,
          revenue: 0,
          image_url: products.find((p) => p.id === item.product_id)?.image_url || null,
        };
        existing.count += item.quantity;
        existing.revenue += Number(item.subtotal);
        productMap.set(item.product_name, existing);
      }
    }
    return Array.from(productMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [sales, products]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  if (loading) {
    return (
      <>
        <Header />
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-foreground" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Greeting */}
          <div className="mb-8 animate-fade-up">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {greeting}, {business?.name}
                </h1>
                <p className="mt-1.5 text-muted-foreground">
                  Here&apos;s what&apos;s happening with your business today.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {formatDate(new Date(), 'long')}
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 stagger sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Revenue"
              value={stats.revenue}
              previousValue={stats.prevRevenue}
              currency={currency}
              trendData={stats.revenueTrend}
              accent
              icon={DollarSign}
              className="sm:col-span-2 lg:col-span-2"
            />
            <KpiCard
              label="Sales"
              value={stats.salesCount}
              previousValue={stats.prevSalesCount}
              formatAsCurrency={false}
              trendData={stats.salesTrend}
              icon={ShoppingCart}
            />
            <KpiCard
              label="Avg order value"
              value={stats.avgOrder}
              previousValue={stats.prevAvgOrder}
              currency={currency}
              icon={Receipt}
            />
          </div>

          {/* Secondary KPI row */}
          <div className="mt-4 grid grid-cols-1 gap-4 stagger sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Active customers"
              value={stats.activeCustomers}
              previousValue={stats.prevActiveCustomers}
              formatAsCurrency={false}
              icon={Users}
            />
            <KpiCard
              label="Total products"
              value={products.length}
              previousValue={products.length}
              formatAsCurrency={false}
              icon={Package}
            />
            <KpiCard
              label="Total customers"
              value={customers.length}
              previousValue={customers.length}
              formatAsCurrency={false}
              icon={Users}
            />
            <KpiCard
              label="All-time revenue"
              value={sales.filter((s) => s.status !== 'refunded').reduce((s, sale) => s + Number(sale.total), 0)}
              previousValue={0}
              currency={currency}
              icon={TrendingUp}
            />
          </div>

          {/* Revenue Chart */}
          <div className="mt-6 animate-fade-up">
            <RevenueChart sales={sales} currency={currency} />
          </div>

          {/* Recent sales + Top products */}
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Recent sales */}
            <div className="lg:col-span-2 rounded-xl border border-border bg-card overflow-hidden animate-fade-up">
              <div className="flex items-center justify-between border-b border-border p-5">
                <h3 className="font-semibold tracking-tight">Recent sales</h3>
                <Link
                  href="/sales"
                  className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  View all <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentSales.length === 0 ? (
                <EmptyState
                  icon={ShoppingCart}
                  title="No sales yet"
                  description="Your recent sales will appear here once you make your first sale."
                  actionHref="/sales?new=true"
                  actionLabel="Make a sale"
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="px-5 py-3 text-left font-medium">Customer</th>
                        <th className="px-5 py-3 text-left font-medium">Items</th>
                        <th className="px-5 py-3 text-left font-medium">Amount</th>
                        <th className="px-5 py-3 text-left font-medium">Payment</th>
                        <th className="px-5 py-3 text-left font-medium">Status</th>
                        <th className="px-5 py-3 text-left font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentSales.map((sale) => (
                        <tr
                          key={sale.id}
                          className="border-b border-border/50 transition-colors last:border-0 hover:bg-secondary/30"
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium">
                                {sale.customer ? initials(sale.customer.name) : 'WI'}
                              </div>
                              <span className="font-medium">
                                {sale.customer?.name || 'Walk-in customer'}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">
                            {sale.sale_items?.length || 0} item{(sale.sale_items?.length || 0) !== 1 ? 's' : ''}
                          </td>
                          <td className="px-5 py-3 font-medium">{formatCurrency(sale.total, currency)}</td>
                          <td className="px-5 py-3"><PaymentBadge method={sale.payment_method} /></td>
                          <td className="px-5 py-3"><StatusBadge status={sale.status} /></td>
                          <td className="px-5 py-3 text-muted-foreground">{timeAgo(sale.sale_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Top products */}
            <div className="rounded-xl border border-border bg-card overflow-hidden animate-fade-up">
              <div className="border-b border-border p-5">
                <h3 className="font-semibold tracking-tight">Top products</h3>
                <p className="mt-1 text-xs text-muted-foreground">By revenue, all time</p>
              </div>

              {topProducts.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No product sales"
                  description="Add products and make sales to see your top performers."
                />
              ) : (
                <div className="divide-y divide-border/50">
                  {topProducts.map((product, i) => {
                    const maxRevenue = topProducts[0].revenue || 1;
                    return (
                      <div key={product.name} className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-accent-subtle text-xs font-semibold text-primary">
                            {i + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{product.name}</p>
                            <p className="text-xs text-muted-foreground">{product.count} sold</p>
                          </div>
                          <span className="text-sm font-medium">{formatCurrency(product.revenue, currency)}</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-gradient-accent transition-all duration-700"
                            style={{ width: `${(product.revenue / maxRevenue) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1.5 max-w-xs text-xs text-muted-foreground">{description}</p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-4 rounded-lg bg-gradient-accent px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
