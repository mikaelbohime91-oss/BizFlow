'use client';

import { useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import { Header } from '@/components/app/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Save, Store, CreditCard, Globe } from 'lucide-react';
import type { BusinessType } from '@/lib/types';

const businessTypes: BusinessType[] = ['Retail', 'Services', 'Restaurant', 'Salon', 'Other'];
const currencies = ['USD', 'EUR', 'GBP', 'GHS', 'NGN', 'KES', 'ZAR', 'XOF'];
const countries = ['United States', 'United Kingdom', 'France', 'Germany', 'Ghana', 'Nigeria', 'Kenya', 'South Africa', 'Ivory Coast', 'Senegal', 'Canada', 'Other'];

export default function BusinessSettingsPage() {
  const { business, refreshBusiness } = useAuth();
  const [name, setName] = useState(business?.name || '');
  const [type, setType] = useState<BusinessType>((business?.type as BusinessType) || 'Retail');
  const [currency, setCurrency] = useState(business?.currency || 'USD');
  const [country, setCountry] = useState(business?.country || 'United States');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!business || !name.trim()) return;
    setSaving(true);

    const { error } = await supabase
      .from('businesses')
      .update({ name: name.trim(), type, currency, country })
      .eq('id', business.id);

    if (error) {
      toast.error('Update failed', { description: error.message });
    } else {
      await refreshBusiness();
      toast.success('Business settings saved');
    }
    setSaving(false);
  };

  return (
    <>
      <Header title="Settings" subtitle="Business configuration" />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 animate-fade-up">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Business settings</h1>
            <p className="mt-1.5 text-muted-foreground">
              Update your business profile and preferences.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 animate-fade-up">
              <h3 className="font-medium">Business profile</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                This information appears across your workspace.
              </p>

              <div className="mt-5 space-y-4">
                <div className="space-y-2">
                  <Label>Business name</Label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10"
                      placeholder="Your business name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Business type</Label>
                  <Select value={type} onValueChange={(v) => setType(v as BusinessType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {businessTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger>
                        <CreditCard className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Country</Label>
                    <Select value={country} onValueChange={setCountry}>
                      <SelectTrigger>
                        <Globe className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="gradient" disabled={saving || !name.trim()}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" /> Save changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
