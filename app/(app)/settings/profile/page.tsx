'use client';

import { useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/auth-provider';
import { Header } from '@/components/app/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, UserCircle } from 'lucide-react';

export default function ProfilePage() {
  const { profile, user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    try {
      // Update profile table
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({ id: user.id, full_name: fullName.trim() });

      if (profileError) throw profileError;

      // Update auth metadata
      await supabase.auth.updateUser({ data: { full_name: fullName.trim() } });

      await refreshProfile();
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Update failed', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    }
    setSaving(false);
  };

  return (
    <>
      <Header title="Settings" subtitle="Your profile" />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 animate-fade-up">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Profile</h1>
            <p className="mt-1.5 text-muted-foreground">
              Manage your personal information.
            </p>
          </div>

          {/* Profile card */}
          <div className="mb-6 rounded-xl border border-border bg-card p-6 animate-fade-up">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-accent text-xl font-semibold text-white shadow-lg shadow-primary/20">
                {(fullName || user?.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium">{fullName || 'Your name'}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 animate-fade-up">
              <h3 className="flex items-center gap-2 font-medium">
                <UserCircle className="h-5 w-5 text-primary" /> Personal information
              </h3>

              <div className="mt-5 space-y-4">
                <div className="space-y-2">
                  <Label>Full name</Label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={user?.email || ''} disabled className="bg-secondary/50" />
                  <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="gradient" disabled={saving}>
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
