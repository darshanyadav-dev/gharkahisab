import { createHash, randomBytes } from "node:crypto";
import type { HouseholdInvitation, InvitationStatus } from "@/types";
import { isInvitationExpired } from "../validations/household.ts";

/**
 * Generates a cryptographically secure 256-bit (64 hex chars) invitation token.
 */
export function generateInvitationToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Computes the SHA-256 hex digest of an invitation token.
 * Only the hash is stored in the database; the raw token is sent only in the link.
 */
export function hashInvitationToken(rawToken: string): string {
  return createHash("sha256").update(rawToken.trim()).digest("hex");
}

export function getEffectiveInvitationStatus(
  invitation: Pick<HouseholdInvitation, "status" | "expires_at">,
  now: Date = new Date()
): InvitationStatus {
  if (
    invitation.status === "pending" &&
    isInvitationExpired(invitation.expires_at, now)
  ) {
    return "expired";
  }
  return invitation.status;
}
