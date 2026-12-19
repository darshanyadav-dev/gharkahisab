import type { Metadata } from "next";
import { Users } from "lucide-react";
import { MilestoneSectionPage } from "@/components/dashboard/milestone-section-page";

export const metadata: Metadata = {
  title: "Family",
};

export default function FamilyPage() {
  return (
    <MilestoneSectionPage
      title="Family"
      description="Manage household membership for Father, Mother, and Son."
      milestoneLabel="Placeholder — Future Milestone"
      icon={Users}
      emptyTitle="Family management is not active yet"
      emptyDescription="This feature will be available in a later development milestone. Household creation, member invitations, and roles will be configured here."
    />
  );
}
