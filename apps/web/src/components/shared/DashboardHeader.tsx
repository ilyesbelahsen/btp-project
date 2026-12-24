"use client";

import { HardHat, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardIdentity } from "@/components/shared/DashboardIdentity";
import { DashboardNavigation } from "@/components/shared/DashboardNavigation";
import type { AuthUser, UserRole } from "@/features/auth/types";

type DashboardHeaderProps = {
  user: AuthUser | null;
  companyName: string | undefined;
  role: UserRole | undefined;
  pathname: string;
  mobileNavOpen: boolean;
  isLoggingOut: boolean;
  onToggleMobileNav: () => void;
  onLogout: () => void;
};

export function DashboardHeader({
  user,
  companyName,
  role,
  pathname,
  mobileNavOpen,
  isLoggingOut,
  onToggleMobileNav,
  onLogout,
}: DashboardHeaderProps) {
  return (
    <header className="relative border-b border-[#DEDED6] bg-[#F6F5F1]/95 px-4 text-[#252823] backdrop-blur-md sm:px-6">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3 py-3">
        <div className="flex min-w-0 items-center">
          <div className="flex items-center gap-2.5">
            <div className="grid size-[34px] shrink-0 place-items-center rounded-[9px_9px_9px_2px] bg-[#252823] text-[#FFFEFA]">
              <HardHat className="size-5" />
            </div>
            <span className="truncate text-[17px] tracking-[-0.045em]">
              BTP <strong className="font-bold">Manager</strong>
            </span>
          </div>
        </div>
        <div className="ml-auto flex min-w-0 items-center gap-2 xl:gap-5">
          <DashboardIdentity
            user={user}
            companyName={companyName}
            pathname={pathname}
            variant="desktop"
          />
          <Button
            variant="ghost"
            size="icon"
            className="size-10 rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B] xl:hidden"
            aria-label={mobileNavOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileNavOpen}
            onClick={onToggleMobileNav}
          >
            {mobileNavOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="hidden min-h-10 rounded-[4px] px-3 text-[13px] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B] xl:inline-flex"
            disabled={isLoggingOut}
            onClick={onLogout}
          >
            <LogOut className="size-4" />
            {isLoggingOut ? "Déconnexion…" : "Déconnexion"}
          </Button>
        </div>
      </div>
      <DashboardIdentity
        user={user}
        companyName={companyName}
        pathname={pathname}
        variant="mobile"
      />
      <DashboardNavigation
        pathname={pathname}
        role={role}
        mobileOpen={mobileNavOpen}
        isLoggingOut={isLoggingOut}
        onLogout={onLogout}
      />
    </header>
  );
}
