"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/auth/actions";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createHouseholdSchema } from "@/lib/validations/household";

/**
 * Creates a household with the authenticated user as its owner and 'son' family role,
 * following the approved GharKaHisab onboarding model.
 */
export async function createHousehold(input: {
  name: string;
}): Promise<ActionResult<{ householdId: string }>> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Supabase is not configured yet.",
    };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: "Please sign in before creating a household.",
    };
  }

  if (!user.email_confirmed_at) {
    return {
      success: false,
      error: "Please verify your email address before creating a household.",
    };
  }

  const parsed = createHouseholdSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid household name.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_household_with_owner", {
    p_name: parsed.data.name,
    p_family_role: "son",
  });

  if (error || !data) {
    return {
      success: false,
      error: "Could not create household. Please try again.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/dashboard");
  revalidatePath("/family");
  revalidatePath("/onboarding");

  return {
    success: true,
    message: "Household created! You are the household owner (Son).",
    data: { householdId: String(data) },
  };
}
