'use client';

import { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency, formatCompactCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Sale } from '@/lib/types';

type Range = '7d' | '30d' | '90d';

interface RevenueChartProps {
  sales: Sale[];
  currency: string;
}

export function RevenueChart({ sales, currency }: RevenueChartProps) {
  const [range, setRange] = useState<Range>('30d');

  const data = useMemo(() => {
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const now = new Date();
    const buckets: { date: string; label: string; revenue: number; orders: number }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const key = d.toISOString().split('T')[0];
      buckets.push({
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: 0,
        orders: 0,
      });
    }

    const bucketMap = new Map(buckets.map((b) => [b.date, b]));

    for (const sale of sales) {
      if (sale.status === 'refunded') continue;
      const d = new Date(sale.sale_date);
      d.setHours(0, 0, 0, 0);
      const key = d.toISOString().split('T')[0];
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.revenue += Number(sale.total);
        bucket.orders += 1;
      }
    }

    // For 90d, aggregate weekly to reduce noise
    if (range === '90d') {
      const weekly: { date: string; label: string; revenue: number; orders: number }[] = [];
      for (let i = 0; i < buckets.length; i += 7) {
        const week = buckets.slice(i, i + 7);
        weekly.push({
          date: week[0].date,
          label: week[0].label,
          revenue: week.reduce((s, b) => s + b.revenue, 0),
          orders: week.reduce((s, b) => s + b.orders, 0),
        });
      }
      return weekly;
    }

    return buckets;
  }, [sales, range]);

  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);

  const ranges: { value: Range; label: string }[] = [
    { value: '7d', label: '7 days' },
    { value: '30d', label: '30 days' },
    { value: '90d', label: '90 days' },
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold tracking-tight">Revenue analytics</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Total:{' '}
            <span className="font-medium text-foreground">
              {formatCurrency(totalRevenue, currency)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-secondary/50 p-1">
          {ranges.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-all',
                range === r.value
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-[280px] w-full">
        {data.every((d) => d.revenue === 0) ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No sales data for this period yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(244 84% 62%)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="hsl(244 84% 62%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                vertical={false}
                opacity={0.5}
              />
              <XAxis
                dataKey="label"
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                interval={range === '7d' ? 0 : range === '30d' ? 5 : 3}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCompactCurrency(v, currency)}
                width={60}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-xl">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="mt-1 text-sm font-medium">
                        {formatCurrency(payload[0].value as number, currency)}
                      </p>
                      {payload[0].payload.orders > 0 && (
                        <p className="text-xs text-muted-foreground">{payload[0].payload.orders} orders</p>
                      )}
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(244 84% 62%)"
                strokeWidth={2}
                fill="url(#revenueGradient)"
                animationDuration={800}
                dot={false}
                activeDot={{ r: 4, fill: 'hsl(244 84% 62%)', strokeWidth: 2, stroke: 'hsl(var(--card))' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
