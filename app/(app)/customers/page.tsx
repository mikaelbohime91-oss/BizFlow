'use client';

import { useState, useMemo } from 'react';
import { Header } from '@/components/app/header';
import { useBusinessData } from '@/hooks/use-business-data';
import { CustomerModal } from '@/components/app/customer-modal';
import { CustomerDetail } from '@/components/app/customer-detail';
import { StatusBadge } from '@/components/app/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate, timeAgo, initials } from '@/lib/format';
import { useAuth } from '@/components/providers/auth-provider';
import { useSubscription, checkLimit } from '@/hooks/use-subscription';
import { UpgradePrompt } from '@/components/app/upgrade-prompt';
import { Search, Plus, UserPlus, Users, Mail, Phone, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Customer, CustomerStatus } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/lib/supabase/client';
import { toast } from 'sonner';

const filters: { value: 'all' | CustomerStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'new', label: 'New' },
  { value: 'inactive', label: 'Inactive' },
];

export default function CustomersPage() {
  const { business } = useAuth();
  const { customers, sales, loading, refresh } = useBusinessData();
  const { plan } = useSubscription();
  const currency = business?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | CustomerStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteCustomer, setDeleteCustomer] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const matchesSearch =
        !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase()) ||
        c.phone?.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === 'all' || c.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [customers, search, filter]);

  const customerLimit = checkLimit('customers', plan, {
    customers: customers.length,
    products: 0,
    salesThisMonth: 0,
  });

  const handleAdd = () => {
    if (customerLimit.exceeded) {
      toast.error('Limit reached', {
        description: `You've reached the ${customerLimit.limit} customer limit on the ${plan.name} plan.`,
      });
      return;
    }
    setEditingCustomer(null);
    setModalOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setDetailOpen(false);
    setModalOpen(true);
  };

  const handleRowClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDetailOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteCustomer) return;
    setDeleting(true);
    const { error } = await supabase.from('customers').delete().eq('id', deleteCustomer.id);
    if (error) {
      toast.error('Delete failed', { description: error.message });
    } else {
      toast.success('Customer deleted');
      setDeleteCustomer(null);
      refresh();
    }
    setDeleting(false);
  };

  if (loading) {
    return (
      <>
        <Header title="Customers" />
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-foreground" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Customers" subtitle="Manage your customer relationships" />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Page header */}
          <div className="mb-6 animate-fade-up">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Customers</h1>
                <p className="mt-1.5 text-muted-foreground">
                  Manage your customers and understand your relationships.
                </p>
              </div>
              <Button variant="gradient" onClick={handleAdd}>
                <Plus className="mr-2 h-4 w-4" /> Add customer
              </Button>
            </div>
          </div>

          {/* Stats summary */}
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <SummaryStat label="Total customers" value={customers.length} />
            <SummaryStat
              label="Active"
              value={customers.filter((c) => c.status === 'active').length}
            />
            <SummaryStat
              label="New"
              value={customers.filter((c) => c.status === 'new').length}
            />
            <SummaryStat
              label="Total spent"
              value={formatCurrency(
                customers.reduce((s, c) => s + c.total_spent, 0),
                currency
              )}
            />
          </div>

          {/* Limit reached banner */}
          {customerLimit.exceeded && (
            <div className="mb-6">
              <UpgradePrompt
                title="You've reached the customer limit"
                description={`The ${plan.name} plan allows up to ${customerLimit.limit} customers. Upgrade to add more customers and grow your business.`}
                currentCount={customerLimit.current}
                limit={customerLimit.limit}
              />
            </div>
          )}

          {/* Search + filters */}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or phone..."
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
              {filters.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-all',
                    filter === f.value
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table / Cards */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center animate-fade-in">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-accent-subtle">
                <Users className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-medium">{search ? 'No customers found' : 'No customers yet'}</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                {search
                  ? 'Try adjusting your search or filters.'
                  : 'Add your first customer to start tracking relationships and purchases.'}
              </p>
              {!search && (
                <Button variant="gradient" className="mt-5" onClick={handleAdd}>
                  <UserPlus className="mr-2 h-4 w-4" /> Add your first customer
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border border-border bg-card lg:block animate-fade-in">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="px-5 py-3 text-left font-medium">Customer</th>
                      <th className="px-5 py-3 text-left font-medium">Contact</th>
                      <th className="px-5 py-3 text-left font-medium">Total purchases</th>
                      <th className="px-5 py-3 text-left font-medium">Last purchase</th>
                      <th className="px-5 py-3 text-left font-medium">Status</th>
                      <th className="px-5 py-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((customer) => (
                      <tr
                        key={customer.id}
                        onClick={() => handleRowClick(customer)}
                        className="cursor-pointer border-b border-border/50 transition-colors last:border-0 hover:bg-secondary/30"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-accent-subtle text-xs font-semibold text-primary">
                              {initials(customer.name)}
                            </div>
                            <div>
                              <p className="font-medium">{customer.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatCurrency(customer.total_spent, currency)} spent
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="space-y-0.5">
                            {customer.phone && (
                              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Phone className="h-3 w-3" /> {customer.phone}
                              </p>
                            )}
                            {customer.email && (
                              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Mail className="h-3 w-3" /> {customer.email}
                              </p>
                            )}
                            {!customer.phone && !customer.email && (
                              <p className="text-xs text-muted-foreground">—</p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <p className="font-medium">{customer.total_purchases}</p>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {customer.last_purchase_at ? timeAgo(customer.last_purchase_at) : '—'}
                        </td>
                        <td className="px-5 py-3"><StatusBadge status={customer.status} /></td>
                        <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground">
                                <MoreVertical className="h-4 w-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleRowClick(customer)}>
                                View details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEdit(customer)}>
                                <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => { setDetailOpen(false); setDeleteCustomer(customer); }}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 lg:hidden animate-fade-in">
                {filtered.map((customer) => (
                  <div
                    key={customer.id}
                    onClick={() => handleRowClick(customer)}
                    className="cursor-pointer rounded-xl border border-border bg-card p-4 transition-colors active:bg-secondary/30"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-accent-subtle text-sm font-semibold text-primary">
                          {initials(customer.name)}
                        </div>
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {customer.total_purchases} purchases · {formatCurrency(customer.total_spent, currency)}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={customer.status} />
                    </div>
                    {(customer.phone || customer.email) && (
                      <div className="mt-3 space-y-1 border-t border-border pt-3">
                        {customer.phone && (
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" /> {customer.phone}
                          </p>
                        )}
                        {customer.email && (
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Mail className="h-3 w-3" /> {customer.email}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <CustomerModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        customer={editingCustomer}
        onSaved={refresh}
      />
      <CustomerDetail
        customer={selectedCustomer}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={handleEdit}
        sales={sales}
      />

      <AlertDialog open={!!deleteCustomer} onOpenChange={(o) => !o && setDeleteCustomer(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete customer?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &ldquo;{deleteCustomer?.name}&rdquo;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function SummaryStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-xl font-semibold">{value}</p>
    </div>
  );
}
