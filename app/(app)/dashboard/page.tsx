import type { Metadata } from "next";
import { FoundationOverview } from "@/components/dashboard/foundation-overview";
import { PageHeader } from "@/components/layout/page-header";
import { getCurrentProfile } from "@/lib/auth/session";
import {
  getCurrentHousehold,
  getCurrentMembership,
} from "@/lib/households/queries";

export const metadata: Metadata = {
  title: "Home",
};

export default async function DashboardPage() {
  const [profile, household, membership] = await Promise.all([
    getCurrentProfile(),
    getCurrentHousehold(),
    getCurrentMembership(),
  ]);

  return (
    <div>
      <PageHeader
        title="Home"
        description="Your simple, shared household finance notebook."
        badgeLabel={household?.name}
      />
      <FoundationOverview
        householdName={household?.name}
        userRole={membership?.family_role}
        memberName={profile?.full_name}
      />
    </div>
  );
}
