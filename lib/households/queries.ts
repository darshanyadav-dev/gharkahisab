import { cache } from "react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type {
  Household,
  HouseholdMember,
  HouseholdMemberWithProfile,
  Profile,
} from "@/types";

/**
 * Returns the authenticated user's household membership, or null.
 */
export const getCurrentMembership = cache(
  async (): Promise<HouseholdMember | null> => {
    const user = await getAuthenticatedUser();
    if (!user) {
      return null;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("household_members")
      .select(
        "id, household_id, user_id, family_role, household_role, joined_at, created_at"
      )
      .eq("user_id", user.id)
      .order("joined_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as HouseholdMember;
  }
);

/**
 * Returns the authenticated user's household, or null.
 */
export const getCurrentHousehold = cache(
  async (): Promise<Household | null> => {
    const membership = await getCurrentMembership();
    if (!membership) {
      return null;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("households")
      .select("id, name, created_by, created_at, updated_at")
      .eq("id", membership.household_id)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as Household;
  }
);

/**
 * Returns all memberships and basic profiles for a household.
 * Enforced by RLS: caller must be a member of the household.
 */
export async function getHouseholdMembers(
  householdId: string
): Promise<HouseholdMemberWithProfile[]> {
  const supabase = await createClient();

  const { data: memberships, error: memError } = await supabase
    .from("household_members")
    .select(
      "id, household_id, user_id, family_role, household_role, joined_at, created_at"
    )
    .eq("household_id", householdId)
    .order("joined_at", { ascending: true });

  if (memError || !memberships || memberships.length === 0) {
    return [];
  }

  const userIds = memberships.map((m) => m.user_id);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .in("id", userIds);

  const profileMap = new Map<
    string,
    Pick<Profile, "id" | "full_name" | "email">
  >();
  for (const p of profiles ?? []) {
    profileMap.set(p.id, p as Pick<Profile, "id" | "full_name" | "email">);
  }

  return memberships.map((m) => ({
    ...(m as HouseholdMember),
    profile: profileMap.get(m.user_id) ?? null,
  }));
}
