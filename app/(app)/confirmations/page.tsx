import type { Metadata } from "next";
import { CheckCheck } from "lucide-react";
import { MilestoneSectionPage } from "@/components/dashboard/milestone-section-page";

export const metadata: Metadata = {
  title: "Confirmations",
};

export default function ConfirmationsPage() {
  return (
    <MilestoneSectionPage
      title="Confirmations"
      description="Two-person acknowledgments for cash and digital handovers."
      milestoneLabel="Placeholder — Future Milestone"
      icon={CheckCheck}
      emptyTitle="Handover confirmations are not active yet"
      emptyDescription="This feature will be available in a later development milestone. Both giver and receiver will review and acknowledge pending handovers here."
    />
  );
}
