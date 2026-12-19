import type { Metadata } from "next";
import { FoundationOverview } from "@/components/dashboard/foundation-overview";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Home",
};

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Home"
        description="Your simple, shared household finance notebook."
        badgeLabel="Milestone 1"
      />
      <FoundationOverview />
    </div>
  );
}
