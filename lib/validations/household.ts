import { z } from "zod";
import { emailSchema } from "./auth.ts";
import type { FamilyRole, HouseholdRole } from "@/types";

export const FAMILY_ROLES: readonly FamilyRole[] = [
  "father",
  "mother",
  "son",
] as const;

export const INVITABLE_PARENT_ROLES: readonly ("father" | "mother")[] = [
  "father",
  "mother",
] as const;

export const FAMILY_ROLE_LABELS: Record<FamilyRole, string> = {
  father: "Father",
  mother: "Mother",
  son: "Son",
};

export const HOUSEHOLD_ROLE_LABELS: Record<HouseholdRole, string> = {
  owner: "Household Owner",
  admin: "Administrator",
  member: "Member",
};

export const familyRoleSchema = z.enum(["father", "mother", "son"], {
  message: "Please choose Father, Mother, or Son",
});

export const invitableRoleSchema = z.enum(["father", "mother"], {
  message: "Please choose Father or Mother",
});

export const householdNameSchema = z
  .string()
  .trim()
  .min(2, "Household name must be at least 2 characters")
  .max(80, "Household name must be 80 characters or fewer");

export const createHouseholdSchema = z.object({
  name: householdNameSchema,
});

export const createInvitationSchema = z.object({
  email: emailSchema,
  familyRole: invitableRoleSchema,
});

export const invitationTokenSchema = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{64}$/i, "Invalid invitation token format");

export function isInvitationExpired(
  expiresAt: string | Date,
  now: Date = new Date()
): boolean {
  const expiryDate =
    typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt;
  if (Number.isNaN(expiryDate.getTime())) {
    return true;
  }
  return expiryDate.getTime() <= now.getTime();
}

export type CreateHouseholdInput = z.infer<typeof createHouseholdSchema>;
export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
