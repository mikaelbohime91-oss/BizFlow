'use client';

import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import { useBusinessData } from '@/hooks/use-business-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatCurrency, initials } from '@/lib/format';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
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
  Minus,
  X,
  ShoppingCart,
  CheckCircle2,
  Loader2,
  Package,
  User,
} from 'lucide-react';
import type { CartItem, PaymentMethod } from '@/lib/types';

interface NewSaleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompleted: () => void;
}

const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'card', label: 'Card' },
  { value: 'other', label: 'Other' },
];

export function NewSaleDialog({ open, onOpenChange, onCompleted }: NewSaleDialogProps) {
  const { business } = useAuth();
  const { products, customers, refresh } = useBusinessData();
  const currency = business?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState<string>('walk-in');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [discount, setDiscount] = useState('0');
  const [completing, setCompleting] = useState(false);
  const [success, setSuccess] = useState<{ reference: string; total: number } | null>(null);

  useEffect(() => {
    if (open) {
      setCart([]);
      setCustomerId('walk-in');
      setPaymentMethod('cash');
      setDiscount('0');
      setSuccess(null);
      setSearch('');
    }
  }, [open]);

  const filteredProducts = useMemo(() => {
    return products.filter(
      (p) =>
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase()) ||
        p.category?.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const subtotal = cart.reduce((s, item) => s + item.product.price * item.quantity, 0);
  const discountNum = Math.min(parseFloat(discount) || 0, subtotal);
  const total = subtotal - discountNum;

  const addToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    if (product.stock <= 0) {
      toast.error('Out of stock', { description: `${product.name} is not available.` });
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === productId);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error('Maximum stock reached', { description: `Only ${product.stock} available.` });
          return prev;
        }
        return prev.map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const newQty = item.quantity + delta;
          if (newQty > item.product.stock) {
            toast.error('Maximum stock reached', { description: `Only ${item.product.stock} available.` });
            return item;
          }
          return { ...item, quantity: newQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const completeSale = async () => {
    if (!business || cart.length === 0) return;
    setCompleting(true);

    try {
      const ref = `SAL-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;

      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .insert({
          business_id: business.id,
          customer_id: customerId === 'walk-in' ? null : customerId,
          reference: ref,
          subtotal,
          discount: discountNum,
          total,
          payment_method: paymentMethod,
          status: 'completed',
        })
        .select()
        .single();

      if (saleError) throw saleError;

      // Insert sale items
      const saleItems = cart.map((item) => ({
        sale_id: sale.id,
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.product.price,
        subtotal: item.product.price * item.quantity,
      }));

      const { error: itemsError } = await supabase.from('sale_items').insert(saleItems);
      if (itemsError) throw itemsError;

      // Update product stock and total_sales
      for (const item of cart) {
        await supabase
          .from('products')
          .update({
            stock: item.product.stock - item.quantity,
            total_sales: item.product.total_sales + item.quantity,
          })
          .eq('id', item.product.id);
      }

      // Update customer stats
      if (customerId !== 'walk-in') {
        const customer = customers.find((c) => c.id === customerId);
        if (customer) {
          await supabase
            .from('customers')
            .update({
              total_spent: customer.total_spent + total,
              total_purchases: customer.total_purchases + 1,
              last_purchase_at: new Date().toISOString(),
              status: 'active',
            })
            .eq('id', customerId);
        }
      }

      setSuccess({ reference: ref, total });
      refresh();
      onCompleted();
    } catch (err) {
      toast.error('Sale failed', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setCompleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl overflow-hidden p-0 h-[90vh] max-h-[800px]">
        {success ? (
          <SuccessScreen
            reference={success.reference}
            total={success.total}
            currency={currency}
            onClose={() => onOpenChange(false)}
          />
        ) : (
          <div className="flex h-full flex-col sm:flex-row">
            {/* Left: product picker */}
            <div className="flex flex-1 flex-col border-b border-border sm:border-b-0 sm:border-r">
              <div className="border-b border-border p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products by name, SKU, or category..."
                    className="pl-10"
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {products.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <Package className="h-10 w-10 text-muted-foreground/40" />
                    <p className="mt-3 text-sm font-medium">No products yet</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Add products first to start making sales.
                    </p>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No products match your search.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {filteredProducts.map((product) => {
                      const inCart = cart.find((i) => i.product.id === product.id);
                      const outOfStock = product.stock <= 0;
                      return (
                        <button
                          key={product.id}
                          onClick={() => addToCart(product.id)}
                          disabled={outOfStock}
                          className={cn(
                            'group relative overflow-hidden rounded-xl border text-left transition-all',
                            outOfStock
                              ? 'cursor-not-allowed border-border opacity-50'
                              : 'border-border bg-card hover:border-primary/40 hover:bg-secondary/30',
                            inCart && 'border-primary ring-1 ring-primary'
                          )}
                        >
                          <div className="aspect-square overflow-hidden bg-secondary">
                            {product.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Package className="h-8 w-8 text-muted-foreground/30" />
                              </div>
                            )}
                          </div>
                          <div className="p-2.5">
                            <p className="line-clamp-1 text-xs font-medium">{product.name}</p>
                            <div className="mt-1 flex items-center justify-between">
                              <span className="text-sm font-semibold">{formatCurrency(product.price, currency)}</span>
                              {inCart ? (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-white">
                                  {inCart.quantity}
                                </span>
                              ) : (
                                <span className="text-[10px] text-muted-foreground">{product.stock} left</span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right: cart */}
            <div className="flex w-full flex-col sm:w-[380px]">
              <div className="border-b border-border p-4">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Cart</h3>
                  {cart.length > 0 && (
                    <span className="ml-auto rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                      {cart.length} item{cart.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>

              {/* Cart items */}
              <div className="flex-1 overflow-y-auto p-4">
                {cart.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary">
                      <ShoppingCart className="h-6 w-6 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm font-medium">Cart is empty</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Click products to add them here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {cart.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
                      >
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-secondary">
                          {item.product.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.product.image_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package className="h-4 w-4 text-muted-foreground/50" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(item.product.price, currency)} each
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateQuantity(item.product.id, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Checkout section */}
              {cart.length > 0 && (
                <div className="border-t border-border p-4 space-y-3">
                  {/* Customer selector */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <User className="h-3.5 w-3.5" /> Customer
                    </label>
                    <Select value={customerId} onValueChange={setCustomerId}>
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="walk-in">Walk-in customer</SelectItem>
                        {customers.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Payment method */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Payment method</label>
                    <div className="grid grid-cols-4 gap-1">
                      {paymentMethods.map((m) => (
                        <button
                          key={m.value}
                          onClick={() => setPaymentMethod(m.value)}
                          className={cn(
                            'rounded-md border px-1 py-1.5 text-[11px] font-medium transition-all',
                            paymentMethod === m.value
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-border text-muted-foreground hover:text-foreground'
                          )}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="space-y-1.5 rounded-lg bg-secondary/50 p-3 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal, currency)}</span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>Discount</span>
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          min="0"
                          max={subtotal}
                          value={discount}
                          onChange={(e) => setDiscount(e.target.value)}
                          className="h-6 w-20 text-right text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1.5 text-base font-semibold">
                      <span>Total</span>
                      <span>{formatCurrency(total, currency)}</span>
                    </div>
                  </div>

                  <Button
                    variant="gradient"
                    size="lg"
                    className="w-full"
                    onClick={completeSale}
                    disabled={completing}
                  >
                    {completing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
                      </>
                    ) : (
                      <>Complete sale · {formatCurrency(total, currency)}</>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SuccessScreen({
  reference,
  total,
  currency,
  onClose,
}: {
  reference: string;
  total: number;
  currency: string;
  onClose: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center animate-scale-in">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/15">
        <CheckCircle2 className="h-10 w-10 text-success" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight">Sale completed</h2>
      <p className="mt-2 text-muted-foreground">The sale has been recorded successfully.</p>

      <div className="mt-8 w-full max-w-xs space-y-3 rounded-xl border border-border bg-card p-5 text-left">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Reference</span>
          <span className="text-sm font-medium">{reference}</span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="text-sm text-muted-foreground">Total collected</span>
          <span className="text-lg font-semibold">{formatCurrency(total, currency)}</span>
        </div>
      </div>

      <Button variant="gradient" size="lg" className="mt-8 w-full max-w-xs" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}
