import {
  Building2,
  Clock,
  ContactRound,
  Euro,
  LayoutDashboard,
  Receipt,
  Settings2,
  TrendingUp,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/features/auth/types";

export type DashboardNavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: readonly UserRole[];
};

export const dashboardNavigationItems: DashboardNavigationItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "PATRON", "COMPTABLE"],
  },
  {
    href: "/dashboard/reporting",
    label: "Reporting",
    icon: TrendingUp,
    roles: ["ADMIN", "PATRON", "COMPTABLE"],
  },
  {
    href: "/dashboard/chantiers",
    label: "Chantiers",
    icon: Building2,
    roles: ["ADMIN", "PATRON", "COMPTABLE", "CONDUCTEUR"],
  },
  {
    href: "/dashboard/ouvriers",
    label: "Ouvriers",
    icon: Users,
    roles: ["ADMIN", "PATRON"],
  },
  {
    href: "/dashboard/contacts",
    label: "Contacts",
    icon: ContactRound,
    roles: ["ADMIN", "PATRON", "COMPTABLE"],
  },
  {
    href: "/dashboard/acces",
    label: "Accès",
    icon: UsersRound,
    roles: ["ADMIN", "PATRON"],
  },
  {
    href: "/dashboard/notes-de-frais",
    label: "Notes de frais",
    icon: Receipt,
    roles: ["ADMIN", "PATRON", "COMPTABLE", "CONDUCTEUR"],
  },
  {
    href: "/dashboard/pointages",
    label: "Pointages",
    icon: Clock,
    roles: ["ADMIN", "PATRON", "COMPTABLE"],
  },
  {
    href: "/dashboard/paie",
    label: "Paie",
    icon: Euro,
    roles: ["ADMIN", "PATRON", "COMPTABLE"],
  },
  {
    href: "/dashboard/paie/indemnites",
    label: "Indemnités",
    icon: Euro,
    roles: ["ADMIN", "PATRON", "COMPTABLE"],
  },
  {
    href: "/dashboard/parametres/zones",
    label: "Zones",
    icon: Settings2,
    roles: ["ADMIN", "PATRON"],
  },
];
