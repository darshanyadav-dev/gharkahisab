export type NavItemId =
  | "dashboard"
  | "received"
  | "expenses"
  | "confirmations"
  | "transactions"
  | "reports"
  | "family"
  | "settings";

export interface NavItem {
  id: NavItemId;
  label: string;
  href: string;
  description: string;
  showInMobileBar?: boolean;
}

export type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";

export type FamilyRole = "father" | "mother" | "son";

export type HouseholdRole = "owner" | "admin" | "member";

export type InvitationStatus = "pending" | "accepted" | "expired" | "revoked";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Household {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface HouseholdMember {
  id: string;
  household_id: string;
  user_id: string;
  family_role: FamilyRole;
  household_role: HouseholdRole;
  joined_at: string;
  created_at: string;
}

export interface HouseholdMemberWithProfile extends HouseholdMember {
  profile: Pick<Profile, "id" | "full_name" | "email"> | null;
}

export interface HouseholdInvitation {
  id: string;
  household_id: string;
  invited_email: string;
  family_role: FamilyRole;
  invited_by: string;
  status: InvitationStatus;
  expires_at: string;
  accepted_by: string | null;
  accepted_at: string | null;
  created_at: string;
}
