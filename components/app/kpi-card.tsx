'use client';

import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCompactCurrency, formatCurrency } from '@/lib/format';

interface KpiCardProps {
  label: string;
  value: number;
  previousValue: number;
  formatAsCurrency?: boolean;
  currency?: string;
  trendData?: number[];
  accent?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}

export function KpiCard({
  label,
  value,
  previousValue,
  formatAsCurrency = true,
  currency = 'USD',
  trendData,
  accent = false,
  icon: Icon,
  className,
}: KpiCardProps) {
  const change = previousValue > 0 ? ((value - previousValue) / previousValue) * 100 : 0;
  const isPositive = change >= 0;
  const hasPrevious = previousValue > 0;

  const formattedValue = formatAsCurrency
    ? formatCompactCurrency(value, currency)
    : value.toLocaleString('en-US');

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:border-muted-foreground/30',
        accent && 'border-gradient',
        className
      )}
    >
      {accent && (
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
      )}

      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{label}</span>
          {Icon && (
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                accent ? 'bg-primary/15 text-primary' : 'bg-secondary text-muted-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-semibold tracking-tight">
            {formatAsCurrency && !accent ? formatCurrency(value, currency) : formattedValue}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between">
          {hasPrevious ? (
            <div
              className={cn(
                'flex items-center gap-1 text-xs font-medium',
                isPositive ? 'text-success' : 'text-destructive'
              )}
            >
              {isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {isPositive ? '+' : ''}
              {change.toFixed(1)}%
              <span className="text-muted-foreground">vs last period</span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">No prior data</span>
          )}

          {trendData && trendData.length > 1 && <MiniSparkline data={trendData} positive={isPositive} />}
        </div>
      </div>
    </div>
  );
}

function MiniSparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 28;
  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((d - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');

  const color = positive ? 'hsl(142 71% 45%)' : 'hsl(0 72% 51%)';

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={width} cy={height - ((data[data.length - 1] - min) / range) * height} r="2.5" fill={color} />
    </svg>
  );
}
