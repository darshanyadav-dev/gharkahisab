import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { MilestoneSectionPage } from "@/components/dashboard/milestone-section-page";

export const metadata: Metadata = {
  title: "Reports",
};

export default function ReportsPage() {
  return (
    <MilestoneSectionPage
      title="Reports"
      description="Monthly household summaries and printable PDF exports."
      milestoneLabel="Placeholder — Future Milestone"
      icon={BarChart3}
      emptyTitle="Monthly reports are not active yet"
      emptyDescription="This feature will be available in a later development milestone. Monthly category breakdowns and PDF exports will be generated here."
    />
  );
}
