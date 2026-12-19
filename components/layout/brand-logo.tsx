import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/dashboard",
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <BookOpenCheck className="size-5" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-lg font-bold tracking-tight text-foreground">
            GharKaHisab
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            Household Notebook
          </span>
        </span>
      )}
    </Link>
  );
}
