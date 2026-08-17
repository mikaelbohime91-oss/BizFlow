'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/app/header';
import { useBusinessData } from '@/hooks/use-business-data';
import { NewSaleDialog } from '@/components/app/new-sale-dialog';
import { StatusBadge, PaymentBadge } from '@/components/app/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate, timeAgo, initials } from '@/lib/format';
import { useAuth } from '@/components/providers/auth-provider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  Plus,
  ShoppingCart,
  DollarSign,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import type { PaymentMethod, SaleStatus } from '@/lib/types';

function SalesPageContent() {
  const searchParams = useSearchParams();
  const { business } = useAuth();
  const { sales, loading, refresh } = useBusinessData();
  const currency = business?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [saleDialogOpen, setSaleDialogOpen] = useState(searchParams.get('new') === 'true');

  const filtered = useMemo(() => {
    const now = new Date();
    return sales.filter((sale) => {
      const matchesSearch =
        !search ||
        sale.reference?.toLowerCase().includes(search.toLowerCase()) ||
        sale.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
        sale.sale_items?.some((i: any) => i.product_name.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus = statusFilter === 'all' || sale.status === statusFilter;
      const matchesPayment = paymentFilter === 'all' || sale.payment_method === paymentFilter;

      let matchesDate = true;
      if (dateFilter !== 'all') {
        const saleDate = new Date(sale.sale_date);
        const days = dateFilter === '7d' ? 7 : dateFilter === '30d' ? 30 : 90;
        const cutoff = new Date(now);
        cutoff.setDate(cutoff.getDate() - days);
        matchesDate = saleDate >= cutoff;
      }

      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });
  }, [sales, search, statusFilter, paymentFilter, dateFilter]);

  const stats = useMemo(() => {
    const validSales = filtered.filter((s) => s.status !== 'refunded');
    const totalRevenue = validSales.reduce((s, sale) => s + Number(sale.total), 0);
    const avgSale = validSales.length > 0 ? totalRevenue / validSales.length : 0;
    return {
      totalRevenue,
      count: filtered.length,
      avgSale,
    };
  }, [filtered]);

  if (loading) {
    return (
      <>
        <Header title="Sales" />
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-foreground" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Sales" subtitle="Track all your transactions" />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Page header */}
          <div className="mb-6 animate-fade-up">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sales</h1>
                <p className="mt-1.5 text-muted-foreground">
                  Track every transaction and keep your records accurate.
                </p>
              </div>
              <Button variant="gradient" onClick={() => setSaleDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> New sale
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-1 gap-4 stagger sm:grid-cols-3">
            <StatCard
              label="Total revenue"
              value={formatCurrency(stats.totalRevenue, currency)}
              icon={DollarSign}
              accent
            />
            <StatCard
              label="Number of sales"
              value={stats.count.toString()}
              icon={Receipt}
            />
            <StatCard
              label="Average sale"
              value={formatCurrency(stats.avgSale, currency)}
              icon={TrendingUp}
            />
          </div>

          {/* Filters */}
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by reference, customer, or product..."
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All time</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All payments</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Sales table */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center animate-fade-in">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-accent-subtle">
                <ShoppingCart className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-medium">
                {sales.length === 0 ? 'No sales yet' : 'No sales match your filters'}
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                {sales.length === 0
                  ? 'Make your first sale to start tracking revenue.'
                  : 'Try adjusting your search or filters.'}
              </p>
              {sales.length === 0 && (
                <Button variant="gradient" className="mt-5" onClick={() => setSaleDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" /> New sale
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border border-border bg-card lg:block animate-fade-in">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="px-5 py-3 text-left font-medium">Sale ID</th>
                        <th className="px-5 py-3 text-left font-medium">Customer</th>
                        <th className="px-5 py-3 text-left font-medium">Items</th>
                        <th className="px-5 py-3 text-left font-medium">Total</th>
                        <th className="px-5 py-3 text-left font-medium">Payment</th>
                        <th className="px-5 py-3 text-left font-medium">Status</th>
                        <th className="px-5 py-3 text-left font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((sale) => (
                        <tr
                          key={sale.id}
                          className="border-b border-border/50 transition-colors last:border-0 hover:bg-secondary/30"
                        >
                          <td className="px-5 py-3 font-mono text-xs font-medium">
                            {sale.reference || sale.id.slice(0, 8)}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-medium">
                                {sale.customer ? initials(sale.customer.name) : 'WI'}
                              </div>
                              <span className="text-sm">{sale.customer?.name || 'Walk-in'}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">
                            {sale.sale_items?.map((i: any) => `${i.quantity}× ${i.product_name}`).join(', ') || '—'}
                          </td>
                          <td className="px-5 py-3 font-medium">{formatCurrency(sale.total, currency)}</td>
                          <td className="px-5 py-3"><PaymentBadge method={sale.payment_method} /></td>
                          <td className="px-5 py-3"><StatusBadge status={sale.status} /></td>
                          <td className="px-5 py-3 text-muted-foreground">{formatDate(sale.sale_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 lg:hidden animate-fade-in">
                {filtered.map((sale) => (
                  <div key={sale.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-mono text-xs font-medium text-muted-foreground">
                          {sale.reference || sale.id.slice(0, 8)}
                        </p>
                        <p className="mt-1 font-medium">{sale.customer?.name || 'Walk-in customer'}</p>
                      </div>
                      <StatusBadge status={sale.status} />
                    </div>
                    <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
                      <p className="text-muted-foreground">
                        {sale.sale_items?.map((i: any) => `${i.quantity}× ${i.product_name}`).join(', ') || '—'}
                      </p>
                      <div className="flex items-center justify-between">
                        <PaymentBadge method={sale.payment_method} />
                        <span className="font-semibold">{formatCurrency(sale.total, currency)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{timeAgo(sale.sale_date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <NewSaleDialog
        open={saleDialogOpen}
        onOpenChange={setSaleDialogOpen}
        onCompleted={refresh}
      />
    </>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-border bg-card p-5',
        accent && 'border-gradient'
      )}
    >
      {accent && (
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
      )}
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg',
            accent ? 'bg-primary/15 text-primary' : 'bg-secondary text-muted-foreground'
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function SalesPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header title="Sales" />
          <div className="flex flex-1 items-center justify-center p-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-foreground" />
          </div>
        </>
      }
    >
      <SalesPageContent />
    </Suspense>
  );
}
