import { AppShell } from '@/components/app/app-shell';
import { DemoDataSeeder } from '@/components/providers/demo-data-seeder';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <DemoDataSeeder>{children}</DemoDataSeeder>
    </AppShell>
  );
}
