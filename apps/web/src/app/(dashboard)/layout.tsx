"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DashboardBreadcrumbs } from "@/components/shared/DashboardBreadcrumbs";
import { DashboardHeader } from "@/components/shared/DashboardHeader";
import { PwaInstallNudge } from "@/components/shared/PwaInstallNudge";
import { useDashboardSession } from "@/features/auth/hooks/useDashboardSession";
import { authService } from "@/features/auth/services/auth.service";
import { useCompanyProfile } from "@/features/company/hooks/useCompanyProfile";
import { canAccessDesktopPath } from "@/lib/permissions";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, clearAuth, sessionStatus, setSessionStatus, verifySession } =
    useDashboardSession();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileNavOpenPath, setMobileNavOpenPath] = useState<string | null>(
    null,
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const isMobileNavOpen = mobileNavOpenPath === pathname;
  const companyId =
    sessionStatus === "authenticated" ? user?.companyId : undefined;
  const { data: companyProfile } = useCompanyProfile(companyId);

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
      <DashboardHeader
        user={user}
        companyName={companyProfile?.name}
        role={user?.role}
        pathname={pathname}
        mobileNavOpen={isMobileNavOpen}
        isLoggingOut={isLoggingOut}
        onToggleMobileNav={() =>
          setMobileNavOpenPath(isMobileNavOpen ? null : pathname)
        }
        onLogout={() => void handleLogout()}
      />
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