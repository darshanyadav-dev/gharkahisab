import {
  ArrowLeftRight,
  BarChart3,
  CheckCheck,
  HandCoins,
  Home,
  Receipt,
  Settings,
  Users,
} from "lucide-react";
import type { NavItemId } from "@/types";

interface NavIconProps {
  id: NavItemId;
  className?: string;
}

export function NavIcon({ id, className }: NavIconProps) {
  switch (id) {
    case "dashboard":
      return <Home className={className} aria-hidden="true" />;
    case "received":
      return <HandCoins className={className} aria-hidden="true" />;
    case "expenses":
      return <Receipt className={className} aria-hidden="true" />;
    case "confirmations":
      return <CheckCheck className={className} aria-hidden="true" />;
    case "transactions":
      return <ArrowLeftRight className={className} aria-hidden="true" />;
    case "reports":
      return <BarChart3 className={className} aria-hidden="true" />;
    case "family":
      return <Users className={className} aria-hidden="true" />;
    case "settings":
      return <Settings className={className} aria-hidden="true" />;
  }
}
