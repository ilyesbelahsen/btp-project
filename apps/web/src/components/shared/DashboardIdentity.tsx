import Link from "next/link";
import { Building2 } from "lucide-react";
import type { AuthUser } from "@/features/auth/types";

const ROLE_LABELS: Record<AuthUser["role"], string> = {
  ADMIN: "Administrateur",
  PATRON: "Patron",
  COMPTABLE: "Comptable",
  CONDUCTEUR: "Conducteur de travaux",
  OUVRIER: "Ouvrier",
};

export function DashboardIdentity({
  user,
  companyName,
  pathname,
  variant,
}: {
  user: AuthUser | null;
  companyName: string | undefined;
  pathname: string;
  variant: "desktop" | "mobile";
}) {
  if (variant === "desktop") {
    return (
      <div className="hidden min-w-0 items-center gap-4 xl:flex">
        <Link
          href="/dashboard/entreprise"
          aria-label={`Consulter les informations de ${companyName ?? "l’entreprise"}`}
          aria-current={pathname === "/dashboard/entreprise" ? "page" : undefined}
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
              {companyName ?? "Mon entreprise"}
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
    );
  }

  return (
    <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 border-t border-[#DEDED6] py-2.5 xl:hidden">
      <Link
        href="/dashboard/entreprise"
        aria-label={`Consulter les informations de ${companyName ?? "l’entreprise"}`}
        aria-current={pathname === "/dashboard/entreprise" ? "page" : undefined}
        className="flex min-w-0 items-center gap-2 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
      >
        <Building2
          aria-hidden="true"
          className="size-4 shrink-0 text-[#D86E3B]"
        />
        <span className="truncate text-xs font-semibold text-[#252823]">
          {companyName ?? "Mon entreprise"}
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
  );
}
