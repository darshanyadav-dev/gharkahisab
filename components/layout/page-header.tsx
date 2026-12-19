import { StatusBadge } from "@/components/ui/status-badge";

interface PageHeaderProps {
  title: string;
  description: string;
  badgeLabel?: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badgeLabel,
  actions,
}: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          {badgeLabel && <StatusBadge label={badgeLabel} tone="info" />}
        </div>
        <p className="text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
