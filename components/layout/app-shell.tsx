import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DesktopSidebar } from "@/components/layout/desktop-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-1 bg-background">
      <DesktopSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur-sm md:hidden">
          <BrandLogo />
          <form action={signOut}>
            <button
              type="submit"
              aria-label="Sign Out"
              className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </form>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:px-6 md:px-8 md:py-8 md:pb-10">
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
