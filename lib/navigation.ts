import type { NavItem } from "@/types";

export const APP_NAVIGATION: NavItem[] = [
  {
    id: "dashboard",
    label: "Home",
    href: "/dashboard",
    description: "Household overview and purpose",
    showInMobileBar: true,
  },
  {
    id: "received",
    label: "Money Received",
    href: "/received",
    description: "Records of money received from family members",
    showInMobileBar: true,
  },
  {
    id: "expenses",
    label: "Expenses",
    href: "/expenses",
    description: "Daily household spending and receipts",
    showInMobileBar: true,
  },
  {
    id: "confirmations",
    label: "Confirmations",
    href: "/confirmations",
    description: "Confirmation of money handovers",
    showInMobileBar: true,
  },
  {
    id: "transactions",
    label: "Transactions",
    href: "/transactions",
    description: "Complete household transaction history",
    showInMobileBar: false,
  },
  {
    id: "reports",
    label: "Reports",
    href: "/reports",
    description: "Monthly summaries and financial reports",
    showInMobileBar: false,
  },
  {
    id: "family",
    label: "Family",
    href: "/family",
    description: "Father, Mother, and Son household members",
    showInMobileBar: false,
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    description: "Account and application preferences",
    showInMobileBar: false,
  },
];
