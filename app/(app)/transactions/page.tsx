import type { Metadata } from "next";
import { ArrowLeftRight } from "lucide-react";
import { MilestoneSectionPage } from "@/components/dashboard/milestone-section-page";

export const metadata: Metadata = {
  title: "Transactions",
};

export default function TransactionsPage() {
  return (
    <MilestoneSectionPage
      title="Transactions"
      description="Unified history of verified handovers, expenses, and transfers."
      milestoneLabel="Placeholder — Future Milestone"
      icon={ArrowLeftRight}
      emptyTitle="Transaction history is not active yet"
      emptyDescription="This feature will be available in a later development milestone. A searchable, auditable household ledger will appear here."
    />
  );
}
