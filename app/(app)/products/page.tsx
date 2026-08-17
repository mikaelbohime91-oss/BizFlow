'use client';

import { useState, useMemo } from 'react';
import { Header } from '@/components/app/header';
import { useBusinessData } from '@/hooks/use-business-data';
import { ProductModal } from '@/components/app/product-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/format';
import { useAuth } from '@/components/providers/auth-provider';
import { supabase } from '@/lib/supabase/client';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  PackagePlus,
  Package,
  MoreVertical,
  Pencil,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import type { Product } from '@/lib/types';

export default function ProductsPage() {
  const { business } = useAuth();
  const { products, loading, refresh } = useBusinessData();
  const currency = business?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    products.forEach((p) => p.category && cats.add(p.category));
    return Array.from(cats).sort();
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const handleAdd = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteProduct) return;
    setDeleting(true);
    const { error } = await supabase.from('products').delete().eq('id', deleteProduct.id);
    if (error) {
      toast.error('Delete failed', { description: error.message });
    } else {
      toast.success('Product deleted');
      setDeleteProduct(null);
      refresh();
    }
    setDeleting(false);
  };

  if (loading) {
    return (
      <>
        <Header title="Products" />
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-foreground" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Products" subtitle="Manage everything you sell" />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Page header */}
          <div className="mb-6 animate-fade-up">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Products</h1>
                <p className="mt-1.5 text-muted-foreground">
                  Manage everything you sell from one place.
                </p>
              </div>
              <Button variant="gradient" onClick={handleAdd}>
                <Plus className="mr-2 h-4 w-4" /> Add product
              </Button>
            </div>
          </div>

          {/* Search + category filter */}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or SKU..."
                className="pl-10"
              />
            </div>
            {categories.length > 0 && (
              <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 overflow-x-auto">
                <button
                  onClick={() => setCategoryFilter('all')}
                  className={cn(
                    'shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-all',
                    categoryFilter === 'all'
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      'shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-all',
                      categoryFilter === cat
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Products grid */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center animate-fade-in">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-accent-subtle">
                <Package className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-medium">{search ? 'No products found' : 'No products yet'}</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                {search
                  ? 'Try adjusting your search or filters.'
                  : 'Add your first product to start selling.'}
              </p>
              {!search && (
                <Button variant="gradient" className="mt-5" onClick={handleAdd}>
                  <PackagePlus className="mr-2 h-4 w-4" /> Add your first product
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 stagger sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={currency}
                  onEdit={() => handleEdit(product)}
                  onDelete={() => setDeleteProduct(product)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <ProductModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        product={editingProduct}
        onSaved={refresh}
      />

      <AlertDialog open={!!deleteProduct} onOpenChange={(o) => !o && setDeleteProduct(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &ldquo;{deleteProduct?.name}&rdquo;. This action cannot be undone.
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

function ProductCard({
  product,
  currency,
  onEdit,
  onDelete,
}: {
  product: Product;
  currency: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const stockStatus =
    product.stock > 10
      ? { label: 'In stock', class: 'text-success' }
      : product.stock > 0
      ? { label: 'Low stock', class: 'text-warning' }
      : { label: 'Out of stock', class: 'text-destructive' };

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:border-muted-foreground/30">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="h-10 w-10 text-muted-foreground/40" />
          </div>
        )}
        {product.category && (
          <span className="absolute left-3 top-3 rounded-md bg-background/80 px-2 py-1 text-xs font-medium backdrop-blur-sm">
            {product.category}
          </span>
        )}
        <div className="absolute right-3 top-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex h-7 w-7 items-center justify-center rounded-lg bg-background/80 text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground opacity-0 group-hover:opacity-100">
                <MoreVertical className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium leading-tight">{product.name}</h3>
        </div>
        {product.description && (
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{product.description}</p>
        )}

        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-lg font-semibold">{formatCurrency(product.price, currency)}</p>
            {product.cost_price > 0 && (
              <p className="text-xs text-muted-foreground">
                Cost: {formatCurrency(product.cost_price, currency)}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className={cn('text-xs font-medium', stockStatus.class)}>{stockStatus.label}</p>
            <p className="text-xs text-muted-foreground">{product.stock} units</p>
          </div>
        </div>

        {product.total_sales > 0 && (
          <div className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
            <AlertCircle className="h-3 w-3" />
            {formatNumber(product.total_sales)} sold
          </div>
        )}
      </div>
    </div>
  );
}
