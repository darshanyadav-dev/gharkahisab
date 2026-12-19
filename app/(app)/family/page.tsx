import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FamilyManagementView } from "@/components/family/family-management-view";
import { PageHeader } from "@/components/layout/page-header";
import {
  getCurrentHousehold,
  getCurrentMembership,
  getHouseholdMembers,
} from "@/lib/households/queries";
import { getHouseholdInvitations } from "@/lib/invitations/queries";

export const metadata: Metadata = {
  title: "Family",
};

export default async function FamilyPage() {
  const [household, membership] = await Promise.all([
    getCurrentHousehold(),
    getCurrentMembership(),
  ]);

  if (!household || !membership) {
    redirect("/onboarding");
  }

  const isOwnerOrAdmin =
    membership.household_role === "owner" ||
    membership.household_role === "admin";

  const [members, invitations] = await Promise.all([
    getHouseholdMembers(household.id),
    isOwnerOrAdmin
      ? getHouseholdInvitations(household.id)
      : Promise.resolve([]),
  ]);

  return (
    <div>
      <PageHeader
        title="Family"
        description="Manage household members and invitations for Father, Mother, and Son."
      />
      <FamilyManagementView
        household={household}
        currentMembership={membership}
        members={members}
        invitations={invitations}
      />
    </div>
  );
}
