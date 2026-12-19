"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import type { ActionResult } from "@/lib/auth/actions";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getCurrentMembership } from "@/lib/households/queries";
import {
  generateInvitationToken,
  hashInvitationToken,
} from "@/lib/invitations/tokens";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  createInvitationSchema,
  invitationTokenSchema,
} from "@/lib/validations/household";

const INVITATION_EXPIRY_DAYS = 7;

async function getAppOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

/**
 * Creates a secure, single-use family invitation (owner/admin only).
 * If SUPABASE_SERVICE_ROLE_KEY is configured, also attempts real email delivery
 * via Supabase Auth Admin inviteUserByEmail; otherwise provides the secure link
 * without pretending an email was sent.
 */
export async function createInvitation(input: {
  email: string;
  familyRole: "father" | "mother";
}): Promise<
  ActionResult<{
    invitationId: string;
    inviteUrl: string;
    expiresAt: string;
    emailDelivered: boolean;
    deliveryNote: string;
  }>
> {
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
      error: "Please sign in first.",
    };
  }

  const membership = await getCurrentMembership();
  if (
    !membership ||
    (membership.household_role !== "owner" &&
      membership.household_role !== "admin")
  ) {
    return {
      success: false,
      error: "Only the household owner or administrator can invite members.",
    };
  }

  const parsed = createInvitationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid invitation details.",
    };
  }

  const rawToken = generateInvitationToken();
  const tokenHash = hashInvitationToken(rawToken);
  const expiresAt = new Date(
    Date.now() + INVITATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_household_invitation", {
    p_household_id: membership.household_id,
    p_invited_email: parsed.data.email,
    p_family_role: parsed.data.familyRole,
    p_token_hash: tokenHash,
    p_expires_at: expiresAt,
  });

  if (error || !data) {
    let message = "Could not create invitation.";
    if (error?.message?.includes("idx_unique_pending_invitation")) {
      message = "A pending invitation already exists for this email address.";
    } else if (error?.message?.includes("already filled")) {
      message = "This family role has already been filled in your household.";
    } else if (error?.message?.includes("already a member")) {
      message = "This email address is already a member of your household.";
    }
    return {
      success: false,
      error: message,
    };
  }

  const origin = await getAppOrigin();
  const inviteUrl = `${origin}/invite/accept?token=${encodeURIComponent(rawToken)}`;
  const authCallbackRedirect = `${origin}/auth/callback?next=${encodeURIComponent(`/invite/accept?token=${rawToken}`)}`;

  let emailDelivered = false;
  let deliveryNote =
    "Share the invitation link below with your family member. (Automatic email delivery requires SUPABASE_SERVICE_ROLE_KEY and SMTP configuration.)";

  const adminClient = createAdminClient();
  if (adminClient) {
    const { error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(
      parsed.data.email,
      {
        redirectTo: authCallbackRedirect,
        data: {
          invited_family_role: parsed.data.familyRole,
        },
      }
    );

    if (!inviteErr) {
      emailDelivered = true;
      deliveryNote = `An invitation email was sent to ${parsed.data.email}. You can also share the link below directly.`;
    } else {
      deliveryNote = `Invitation created, but automatic email delivery was not completed (${inviteErr.message}). Please share the link below directly.`;
    }
  }

  revalidatePath("/family");
  return {
    success: true,
    message: deliveryNote,
    data: {
      invitationId: String(data),
      inviteUrl,
      expiresAt,
      emailDelivered,
      deliveryNote,
    },
  };
}

export async function acceptInvitation(
  rawToken: string
): Promise<ActionResult<{ householdId: string }>> {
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
      error: "Please sign in with the invited email address to accept.",
    };
  }

  if (!user.email_confirmed_at) {
    return {
      success: false,
      error: "Please verify your email address before accepting the invitation.",
    };
  }

  const parsedToken = invitationTokenSchema.safeParse(rawToken);
  if (!parsedToken.success) {
    return {
      success: false,
      error: "This invitation link is invalid or incomplete.",
    };
  }

  const tokenHash = hashInvitationToken(parsedToken.data);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_household_invitation", {
    p_token_hash: tokenHash,
  });

  if (error || !data) {
    const rawMsg = error?.message ?? "";
    let friendly = "Unable to accept this invitation.";
    if (rawMsg.includes("revoked")) {
      friendly = "This invitation has been revoked by the household owner.";
    } else if (rawMsg.includes("already been used")) {
      friendly = "This invitation has already been used.";
    } else if (rawMsg.includes("expired")) {
      friendly = "This invitation link has expired.";
    } else if (rawMsg.includes("different email")) {
      friendly =
        "This invitation was sent to a different email address. Please sign in with the invited email.";
    } else if (rawMsg.includes("already belong")) {
      friendly = "Your account already belongs to a household.";
    } else if (rawMsg.includes("Invalid invitation")) {
      friendly = "This invitation link is invalid.";
    }
    return {
      success: false,
      error: friendly,
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/dashboard");
  revalidatePath("/family");
  revalidatePath("/onboarding");

  return {
    success: true,
    message: "You have joined the household!",
    data: { householdId: String(data) },
  };
}

export async function revokeInvitation(
  invitationId: string
): Promise<ActionResult> {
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
      error: "Please sign in first.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("revoke_household_invitation", {
    p_invitation_id: invitationId,
  });

  if (error) {
    return {
      success: false,
      error: "Could not revoke this invitation.",
    };
  }

  revalidatePath("/family");
  return {
    success: true,
    message: "Invitation revoked.",
  };
}
