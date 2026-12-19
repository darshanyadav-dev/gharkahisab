import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";

interface MilestoneSectionPageProps {
  title: string;
  description: string;
  milestoneLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  icon: LucideIcon;
}

export function MilestoneSectionPage({
  title,
  description,
  milestoneLabel,
  emptyTitle,
  emptyDescription,
  icon,
}: MilestoneSectionPageProps) {
  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        badgeLabel={milestoneLabel}
      />
      <EmptyState
        icon={icon}
        milestoneLabel={milestoneLabel}
        title={emptyTitle}
        description={emptyDescription}
      />
    </div>
  );
}
