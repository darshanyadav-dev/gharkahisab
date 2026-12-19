import { createClient } from "@/lib/supabase/server";
import type { HouseholdInvitation } from "@/types";

/**
 * Lists invitations for a household.
 * Protected by RLS (only household admins/owners can read) and column-level GRANT
 * (token_hash is never selectable by authenticated clients).
 */
export async function getHouseholdInvitations(
  householdId: string
): Promise<HouseholdInvitation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("household_invitations")
    .select(
      "id, household_id, invited_email, family_role, invited_by, status, expires_at, accepted_by, accepted_at, created_at"
    )
    .eq("household_id", householdId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data as HouseholdInvitation[];
}
