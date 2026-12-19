import Link from "next/link";
import { LogIn } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DesktopSidebar } from "@/components/layout/desktop-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { StatusBadge } from "@/components/ui/status-badge";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-1 bg-background">
      <DesktopSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-sm md:hidden">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <StatusBadge label="Foundation" tone="info" />
            <Link
              href="/login"
              aria-label="Go to Sign In screen"
              className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <LogIn className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:px-6 md:px-8 md:py-8 md:pb-10">
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
