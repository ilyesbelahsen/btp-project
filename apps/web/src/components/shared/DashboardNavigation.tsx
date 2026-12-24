import Link from "next/link";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { hasRole } from "@/lib/permissions";
import type { UserRole } from "@/features/auth/types";
import {
  dashboardNavigationItems,
  type DashboardNavigationItem,
} from "@/components/shared/dashboard-navigation.items";

type DashboardNavigationProps = {
  pathname: string;
  role: UserRole | undefined;
  mobileOpen: boolean;
  isLoggingOut: boolean;
  onLogout: () => void;
};

export function DashboardNavigation({
  pathname,
  role,
  mobileOpen,
  isLoggingOut,
  onLogout,
}: DashboardNavigationProps) {
  const items = dashboardNavigationItems.filter((item) =>
    hasRole(role, item.roles),
  );

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="mx-auto hidden max-w-[1600px] items-center gap-1 border-t border-[#DEDED6] py-2 xl:flex"
      >
        {items.map((item) => (
          <DashboardNavigationLink
            key={item.href}
            item={item}
            pathname={pathname}
            mobile={false}
          />
        ))}
      </nav>
      {mobileOpen && (
        <div className="mx-auto max-w-[1600px] border-t border-[#DEDED6] bg-[#F6F5F1] pb-1 pt-3 xl:hidden">
          <nav className="grid gap-1" aria-label="Navigation principale">
            {items.map((item) => (
              <DashboardNavigationLink
                key={item.href}
                item={item}
                pathname={pathname}
                mobile
              />
            ))}
            <button
              type="button"
              disabled={isLoggingOut}
              className="flex min-h-11 items-center gap-3 rounded-[4px] px-3 text-left text-[13px] font-medium text-[#41443D] transition-colors hover:bg-[#EAE9E3] hover:text-[#252823] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
              onClick={onLogout}
            >
              <LogOut className="size-4" />
              {isLoggingOut ? "Déconnexion…" : "Déconnexion"}
            </button>
          </nav>
        </div>
      )}
    </>
  );
}

function DashboardNavigationLink({
  item,
  pathname,
  mobile,
}: {
  item: DashboardNavigationItem;
  pathname: string;
  mobile: boolean;
}) {
  const Icon = item.icon;
  const active = pathname === item.href;

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2 rounded-[4px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]",
        mobile
          ? "min-h-11 gap-3 px-3 text-[13px]"
          : "min-h-10 shrink-0 px-3 text-[13px]",
        active
          ? "bg-[#EAE9E3] text-[#252823]"
          : "text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823]",
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0",
          active ? "text-[#D86E3B]" : "text-[#74766E]",
        )}
      />
      {item.label}
    </Link>
  );
}
