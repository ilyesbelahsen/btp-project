"use client";

import axios from "axios";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HardHat,
  LogOut,
  LayoutDashboard,
  Building2,
  Users,
  Clock,
  Euro,
  TrendingUp,
  Settings2,
  ContactRound,
  Receipt,
  UsersRound,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardBreadcrumbs } from "@/components/shared/DashboardBreadcrumbs";
import { PwaInstallNudge } from "@/components/shared/PwaInstallNudge";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";
import { authService } from "@/features/auth/services/auth.service";
import { useCompanyProfile } from "@/features/company/hooks/useCompanyProfile";
import { canAccessDesktopPath, hasRole } from "@/lib/permissions";
import type { UserRole } from "@/features/auth/types";

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrateur",
  PATRON: "Patron",
  COMPTABLE: "Comptable",
  CONDUCTEUR: "Conducteur de travaux",
  OUVRIER: "Ouvrier",
};

const NAV_ITEMS = [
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
] as const;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const router = useRouter();
  const pathname = usePathname();
  const [mobileNavOpenPath, setMobileNavOpenPath] = useState<string | null>(
    null,
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const isMobileNavOpen = mobileNavOpenPath === pathname;
  const [sessionStatus, setSessionStatus] = useState<
    "checking" | "authenticated" | "unauthenticated" | "error"
  >(() => (user ? "authenticated" : "checking"));
  const companyId =
    sessionStatus === "authenticated" ? user?.companyId : undefined;
  const { data: companyProfile } = useCompanyProfile(companyId);

  const verifySession = useCallback(
    () =>
      authService
        .refresh()
        .then(({ user: verifiedUser }) => {
          setAuth(verifiedUser);
          setSessionStatus("authenticated");
        })
        .catch((error: unknown) => {
          clearAuth();

          if (axios.isAxiosError(error) && error.response?.status === 401) {
            setSessionStatus("unauthenticated");
            router.replace("/login");
            return;
          }

          setSessionStatus("error");
        }),
    [clearAuth, router, setAuth],
  );

  useEffect(() => {
    const redirectToLogin = () => {
      clearAuth();
      setSessionStatus("unauthenticated");
      router.replace("/login");
    };
    window.addEventListener("auth:expired", redirectToLogin);
    if (!user) {
      void verifySession();
    }

    return () => window.removeEventListener("auth:expired", redirectToLogin);
  }, [clearAuth, router, user, verifySession]);

  useEffect(() => {
    if (user?.role === "CONDUCTEUR" && pathname === "/dashboard") {
      router.replace("/dashboard/chantiers");
      return;
    }
    if (user && !canAccessDesktopPath(user.role, pathname)) {
      router.replace("/dashboard/forbidden");
    }
  }, [pathname, router, user]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(false);
    try {
      await authService.logout();
      clearAuth();
      router.replace("/login");
    } catch {
      setLogoutError(true);
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (sessionStatus !== "authenticated") {
    return (
      <main className="grid min-h-screen place-items-center bg-[#F6F5F1] p-6">
        <div className="space-y-4 text-center">
          <p role="status" className="text-sm text-[#41443D]">
            {sessionStatus === "checking"
              ? "Vérification de votre session..."
              : sessionStatus === "error"
                ? "Impossible de vérifier votre session."
                : "Redirection vers la connexion..."}
          </p>
          {sessionStatus === "error" && (
            <Button
              onClick={() => {
                setSessionStatus("checking");
                void verifySession();
              }}
            >
              Réessayer
            </Button>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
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
            <div className="hidden min-w-0 items-center gap-4 xl:flex">
              <Link
                href="/dashboard/entreprise"
                aria-label={`Consulter les informations de ${companyProfile?.name ?? "l’entreprise"}`}
                aria-current={
                  pathname === "/dashboard/entreprise" ? "page" : undefined
                }
                className="group flex min-w-0 max-w-64 items-center gap-2.5 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
              >
                <Building2
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[#D86E3B]"
                />
                <span className="min-w-0">
                  <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
                    Entreprise
                  </span>
                  <span className="block truncate text-xs font-semibold text-[#252823] group-hover:text-[#B65326]">
                    {companyProfile?.name ?? "Mon entreprise"}
                  </span>
                </span>
              </Link>
              {user && (
                <>
                  <span aria-hidden="true" className="h-8 w-px bg-[#DEDED6]" />
                  <div className="min-w-0">
                    <p className="max-w-52 truncate text-xs font-semibold text-[#252823]">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#74766E]">
                      {ROLE_LABELS[user.role]}
                    </p>
                  </div>
                </>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B] xl:hidden"
              aria-label={isMobileNavOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={isMobileNavOpen}
              onClick={() =>
                setMobileNavOpenPath(isMobileNavOpen ? null : pathname)
              }
            >
              {isMobileNavOpen ? (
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
              onClick={handleLogout}
            >
              <LogOut className="size-4" />
              {isLoggingOut ? "Déconnexion…" : "Déconnexion"}
            </Button>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 border-t border-[#DEDED6] py-2.5 xl:hidden">
          <Link
            href="/dashboard/entreprise"
            aria-label={`Consulter les informations de ${companyProfile?.name ?? "l’entreprise"}`}
            aria-current={
              pathname === "/dashboard/entreprise" ? "page" : undefined
            }
            className="flex min-w-0 items-center gap-2 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
          >
            <Building2
              aria-hidden="true"
              className="size-4 shrink-0 text-[#D86E3B]"
            />
            <span className="truncate text-xs font-semibold text-[#252823]">
              {companyProfile?.name ?? "Mon entreprise"}
            </span>
          </Link>
          {user && (
            <div className="min-w-0 shrink-0 text-right">
              <p className="max-w-40 truncate text-xs font-semibold text-[#252823]">
                {user.firstName} {user.lastName}
              </p>
              <p className="mt-0.5 text-[10px] text-[#74766E]">
                {ROLE_LABELS[user.role]}
              </p>
            </div>
          )}
        </div>
        <nav
          aria-label="Navigation principale"
          className="mx-auto hidden max-w-[1600px] items-center gap-1 border-t border-[#DEDED6] py-2 xl:flex"
        >
          {NAV_ITEMS.filter(({ roles }) =>
            hasRole(user?.role, roles as readonly UserRole[]),
          ).map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-10 shrink-0 items-center gap-2 rounded-[4px] px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]",
                pathname === href
                  ? "bg-[#EAE9E3] text-[#252823]"
                  : "text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823]",
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  pathname === href ? "text-[#D86E3B]" : "text-[#74766E]",
                )}
              />
              {label}
            </Link>
          ))}
        </nav>
        {isMobileNavOpen && (
          <div className="mx-auto max-w-[1600px] border-t border-[#DEDED6] bg-[#F6F5F1] pb-1 pt-3 xl:hidden">
            <nav className="grid gap-1" aria-label="Navigation principale">
              {NAV_ITEMS.filter(({ roles }) =>
                hasRole(user?.role, roles as readonly UserRole[]),
              ).map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-[4px] px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]",
                    pathname === href
                      ? "bg-[#EAE9E3] text-[#252823]"
                      : "text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823]",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 shrink-0",
                      pathname === href ? "text-[#D86E3B]" : "text-[#74766E]",
                    )}
                  />
                  {label}
                </Link>
              ))}
              <button
                type="button"
                disabled={isLoggingOut}
                className="flex min-h-11 items-center gap-3 rounded-[4px] px-3 text-left text-[13px] font-medium text-[#41443D] transition-colors hover:bg-[#EAE9E3] hover:text-[#252823] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
                onClick={handleLogout}
              >
                <LogOut className="size-4" />
                {isLoggingOut ? "Déconnexion…" : "Déconnexion"}
              </button>
            </nav>
          </div>
        )}
      </header>
      {logoutError && (
        <p
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-2 text-center text-xs text-red-800"
        >
          La déconnexion a échoué. Vérifiez votre connexion et réessayez.
        </p>
      )}
      <div className="border-b border-[#DEDED6] bg-[#FFFEFA] px-4 sm:px-6">
        <div className="mx-auto max-w-[1600px] py-1">
          <Suspense fallback={<div aria-hidden="true" className="min-h-9" />}>
            <DashboardBreadcrumbs />
          </Suspense>
        </div>
      </div>
      <main className="flex-1">{children}</main>
      <PwaInstallNudge />
    </div>
  );
}
