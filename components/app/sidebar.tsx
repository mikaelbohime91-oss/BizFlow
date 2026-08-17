'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/providers/auth-provider';
import { initials } from '@/lib/format';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Settings,
  CreditCard,
  UserCircle,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const overviewNav: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Customers', href: '/customers', icon: Users },
  { label: 'Products', href: '/products', icon: Package },
  { label: 'Sales', href: '/sales', icon: ShoppingCart },
];

const workspaceNav: NavItem[] = [
  { label: 'Business settings', href: '/settings/business', icon: Settings },
  { label: 'Subscription', href: '/settings/subscription', icon: CreditCard },
  { label: 'Profile', href: '/settings/profile', icon: UserCircle },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { business, profile, user } = useAuth();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen flex-col border-r border-border bg-card/50 backdrop-blur-xl transition-[width] duration-300 ease-in-out lg:flex',
        collapsed ? 'w-[72px]' : 'w-[260px]'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-accent shadow-lg shadow-primary/20">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4h16v4H4zM4 10h10v4H4zM4 16h16v4H4z" fill="white" />
          </svg>
        </div>
        {!collapsed && (
          <span className="text-lg font-semibold tracking-tight animate-fade-in">BizFlow</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <NavSection label="Overview" items={overviewNav} collapsed={collapsed} isActive={isActive} />
        <div className="my-5 h-px bg-border" />
        <NavSection label="Workspace" items={workspaceNav} collapsed={collapsed} isActive={isActive} />
      </nav>

      {/* Upgrade card */}
      {!collapsed && (
        <div className="px-3 pb-3 animate-fade-in">
          <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-accent-subtle p-4">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">BizFlow Pro</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Unlock inventory, invoices, and AI insights.
            </p>
            <button className="mt-3 w-full rounded-lg bg-gradient-accent py-2 text-xs font-medium text-white transition-opacity hover:opacity-90">
              Upgrade
            </button>
          </div>
        </div>
      )}

      {/* User profile */}
      <div className="border-t border-border p-3">
        <Link
          href="/settings/profile"
          className={cn(
            'flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-secondary',
            collapsed && 'justify-center'
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-accent text-xs font-semibold text-white">
            {(profile?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1 animate-fade-in">
              <p className="truncate text-sm font-medium">
                {profile?.full_name || 'Account'}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {business?.name || 'No business'}
              </p>
            </div>
          )}
        </Link>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
        aria-label="Toggle sidebar"
      >
        <ChevronLeft className={cn('h-3.5 w-3.5 transition-transform', collapsed && 'rotate-180')} />
      </button>
    </aside>
  );
}

function NavSection({
  label,
  items,
  collapsed,
  isActive,
}: {
  label: string;
  items: NavItem[];
  collapsed: boolean;
  isActive: (href: string) => boolean;
}) {
  return (
    <div>
      {!collapsed && (
        <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60 animate-fade-in">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
                collapsed && 'justify-center',
                active
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-accent" />
              )}
              <item.icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0 transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                )}
              />
              {!collapsed && <span className="animate-fade-in">{item.label}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
