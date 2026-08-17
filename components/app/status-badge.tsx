'use client';

import { cn } from '@/lib/utils';
import type { CustomerStatus, PaymentMethod, SaleStatus } from '@/lib/types';

const statusStyles: Record<string, string> = {
  active: 'bg-success/15 text-success border-success/20',
  new: 'bg-primary/15 text-primary border-primary/20',
  inactive: 'bg-muted text-muted-foreground border-border',
  completed: 'bg-success/15 text-success border-success/20',
  pending: 'bg-warning/15 text-warning border-warning/20',
  refunded: 'bg-destructive/15 text-destructive border-destructive/20',
};

const statusLabels: Record<string, string> = {
  active: 'Active',
  new: 'New',
  inactive: 'Inactive',
  completed: 'Completed',
  pending: 'Pending',
  refunded: 'Refunded',
};

export function StatusBadge({
  status,
  className,
}: {
  status: CustomerStatus | SaleStatus | string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        statusStyles[status] || statusStyles.inactive,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {statusLabels[status] || status}
    </span>
  );
}

const paymentLabels: Record<PaymentMethod, string> = {
  cash: 'Cash',
  mobile_money: 'Mobile Money',
  card: 'Card',
  other: 'Other',
};

export function PaymentBadge({ method }: { method: PaymentMethod | string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-secondary/50 px-2 py-0.5 text-xs font-medium text-muted-foreground">
      {paymentLabels[method as PaymentMethod] || method}
    </span>
  );
}
