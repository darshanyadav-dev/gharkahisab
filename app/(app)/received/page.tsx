import type { Metadata } from "next";
import { HandCoins } from "lucide-react";
import { MilestoneSectionPage } from "@/components/dashboard/milestone-section-page";

export const metadata: Metadata = {
  title: "Money Received",
};

export default function ReceivedPage() {
  return (
    <MilestoneSectionPage
      title="Money Received"
      description="Keep a clear record of household funds given and received."
      milestoneLabel="Placeholder — Future Milestone"
      icon={HandCoins}
      emptyTitle="Money received records are not active yet"
      emptyDescription="This feature will be available in a later development milestone. You will be able to record cash and digital handovers between family members here."
    />
  );
}
