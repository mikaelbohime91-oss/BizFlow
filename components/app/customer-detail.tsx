'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/app/status-badge';
import type { Customer, Sale } from '@/lib/types';
import { formatCurrency, formatDate, timeAgo, initials } from '@/lib/format';
import { useAuth } from '@/components/providers/auth-provider';
import {
  Mail,
  Phone,
  ShoppingBag,
  DollarSign,
  Calendar,
  Pencil,
} from 'lucide-react';

interface CustomerDetailProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (customer: Customer) => void;
  sales: (Sale & { sale_items?: any[] })[];
}

export function CustomerDetail({
  customer,
  open,
  onOpenChange,
  onEdit,
  sales,
}: CustomerDetailProps) {
  const { business } = useAuth();
  const currency = business?.currency || 'USD';

  if (!customer) return null;

  const customerSales = sales
    .filter((s) => s.customer_id === customer.id)
    .sort((a, b) => new Date(b.sale_date).getTime() - new Date(a.sale_date).getTime());

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto border-border bg-background sm:max-w-[480px]">
        <SheetHeader className="border-b border-border pb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-accent text-lg font-semibold text-white shadow-lg shadow-primary/20">
                {initials(customer.name)}
              </div>
              <div>
                <SheetTitle className="text-xl">{customer.name}</SheetTitle>
                <div className="mt-1.5">
                  <StatusBadge status={customer.status} />
                </div>
              </div>
            </div>
            <Button variant="outline" size="icon" onClick={() => onEdit(customer)}>
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* Contact */}
          <div>
            <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Contact
            </h4>
            <div className="space-y-2">
              {customer.email && (
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{customer.email}</span>
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{customer.phone}</span>
                </div>
              )}
              {!customer.email && !customer.phone && (
                <p className="text-sm text-muted-foreground">No contact information.</p>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                <span className="text-xs">Total spent</span>
              </div>
              <p className="mt-2 text-2xl font-semibold">
                {formatCurrency(customer.total_spent, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <ShoppingBag className="h-4 w-4" />
                <span className="text-xs">Purchases</span>
              </div>
              <p className="mt-2 text-2xl font-semibold">{customer.total_purchases}</p>
            </div>
          </div>

          {/* Notes */}
          {customer.notes && (
            <div>
              <h4 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Notes
              </h4>
              <p className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
                {customer.notes}
              </p>
            </div>
          )}

          {/* Purchase history */}
          <div>
            <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Purchase history
            </h4>
            {customerSales.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <ShoppingBag className="mx-auto h-6 w-6 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">No purchases yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {customerSales.map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {sale.sale_items?.map((i: any) => i.product_name).join(', ') || 'Sale'}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(sale.sale_date)}
                      </div>
                    </div>
                    <span className="ml-3 font-medium">{formatCurrency(sale.total, currency)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border pt-4 text-xs text-muted-foreground">
            Customer since {formatDate(customer.created_at)}
            {customer.last_purchase_at && (
              <> · Last purchase {timeAgo(customer.last_purchase_at)}</>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
