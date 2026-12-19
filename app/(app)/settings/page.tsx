import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { MilestoneSectionPage } from "@/components/dashboard/milestone-section-page";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <MilestoneSectionPage
      title="Settings"
      description="Profile preferences, household options, and security settings."
      milestoneLabel="Placeholder — Future Milestone"
      icon={Settings}
      emptyTitle="Settings are not active yet"
      emptyDescription="This feature will be available in a later development milestone. Profile details and household preferences will be managed here."
    />
  );
}
