"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { NavIcon } from "@/components/layout/nav-icon";
import { APP_NAVIGATION } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const primaryMobileItems = APP_NAVIGATION.filter((item) => item.showInMobileBar);
const overflowMobileItems = APP_NAVIGATION.filter(
  (item) => !item.showInMobileBar
);

const mobileShortLabels: Record<string, string> = {
  dashboard: "Home",
  received: "Received",
  expenses: "Expenses",
  confirmations: "Confirm",
};

export function MobileBottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const isOverflowActive = overflowMobileItems.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <>
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setMoreOpen(false)}
          aria-hidden="true"
        />
      )}

      {moreOpen && (
        <div
          role="dialog"
          aria-label="More navigation options"
          className="fixed inset-x-0 bottom-18 z-50 mx-3 rounded-2xl border border-border bg-card p-3 shadow-xl md:hidden"
        >
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <span className="text-sm font-semibold text-foreground">
              More Sections
            </span>
            <button
              type="button"
              onClick={() => setMoreOpen(false)}
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {overflowMobileItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={cn(
                    "flex min-h-12 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/60 text-foreground hover:bg-secondary"
                  )}
                >
                  <NavIcon id={item.id} className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <form action={signOut} className="col-span-2">
              <button
                type="submit"
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-sm md:hidden"
      >
        <div className="grid h-16 grid-cols-5">
          {primaryMobileItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors",
                  isActive
                    ? "text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <NavIcon
                  id={item.id}
                  className={cn("size-5", isActive && "stroke-[2.25]")}
                />
                <span className="truncate">
                  {mobileShortLabels[item.id] ?? item.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            className={cn(
              "flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors",
              moreOpen || isOverflowActive
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Menu className="size-5" aria-hidden="true" />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
