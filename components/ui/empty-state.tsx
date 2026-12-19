import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  milestoneLabel?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  milestoneLabel,
  action,
  className,
}: EmptyStateProps) {
  return (
    <Card
      className={cn("border-dashed border-border bg-card shadow-xs", className)}
    >
      <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Icon className="size-7" aria-hidden="true" />
        </div>
        {milestoneLabel && (
          <StatusBadge label={milestoneLabel} tone="info" className="mb-3" />
        )}
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {action && <div className="mt-6">{action}</div>}
      </CardContent>
    </Card>
  );
}
