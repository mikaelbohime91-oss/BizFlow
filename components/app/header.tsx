'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { MobileNav } from '@/components/app/mobile-nav';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, UserCircle, Settings, ChevronDown, Plus } from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { profile, business, signOut } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6">
      <MobileNav />

      <div className="flex flex-1 items-center gap-4">
        {title && (
          <div className="hidden sm:block">
            <h2 className="text-sm font-medium text-foreground">{title}</h2>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {actions}

        <Button asChild variant="gradient" size="sm" className="hidden sm:inline-flex">
          <Link href="/sales?new=true">
            <Plus className="mr-1.5 h-4 w-4" /> New sale
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg border border-border bg-card p-1.5 pr-2 transition-colors hover:bg-secondary">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-accent text-xs font-semibold text-white">
                {(profile?.full_name || 'U').charAt(0).toUpperCase()}
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{profile?.full_name || 'Account'}</p>
              <p className="truncate text-xs text-muted-foreground">{business?.name || 'No business'}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings/profile">
                <UserCircle className="mr-2 h-4 w-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings/business">
                <Settings className="mr-2 h-4 w-4" /> Business settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                signOut();
                router.push('/login');
              }}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
