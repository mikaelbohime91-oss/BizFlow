export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-20%] h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-accent/10 blur-[120px]" />
        <div className="absolute inset-0 bg-grid opacity-30" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Left brand panel - hidden on mobile */}
        <div className="hidden flex-1 flex-col justify-between p-12 lg:flex xl:p-16">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-accent shadow-lg shadow-primary/30">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 4h16v4H4zM4 10h10v4H4zM4 16h16v4H4z" fill="white" />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-tight">BizFlow</span>
          </div>

          <div className="max-w-md">
            <h2 className="text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">
              The business platform built for{' '}
              <span className="text-gradient">what comes next.</span>
            </h2>
            <p className="mt-6 text-lg text-muted-foreground">
              Manage customers, products, and sales in one beautifully designed workspace.
              No spreadsheets. No complexity. Just clarity.
            </p>

            <div className="mt-10 space-y-4">
              {[
                'Real-time sales analytics and reporting',
                'Built-in POS interface for fast checkout',
                'Customer relationships, organized',
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  </div>
                  <span className="text-sm text-muted-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} BizFlow. Crafted for modern businesses.
          </p>
        </div>

        {/* Right form panel */}
        <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-[420px] animate-fade-up">
            {/* Mobile logo */}
            <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-accent shadow-lg shadow-primary/30">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 4h16v4H4zM4 10h10v4H4zM4 16h16v4H4z" fill="white" />
                </svg>
              </div>
              <span className="text-xl font-semibold tracking-tight">BizFlow</span>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
