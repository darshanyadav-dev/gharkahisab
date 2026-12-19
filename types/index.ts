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
