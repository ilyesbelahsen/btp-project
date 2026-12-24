"use client";

import Link from "next/link";
import {
  BarChart3,
  FileText,
  ListChecks,
  Receipt,
  Users,
} from "lucide-react";
import type { Chantier } from "@/features/chantier/types";

export function ChantierCardNavigation({
  chantier,
  isConducteur,
}: {
  chantier: Chantier;
  isConducteur: boolean;
}) {
  const links = [
    {
      href: `/dashboard/chantiers/${chantier.id}/taches`,
      icon: ListChecks,
      label: "Tâches",
    },
    {
      href: `/dashboard/chantiers/${chantier.id}/ouvriers`,
      icon: Users,
      label: "Ouvriers",
    },
    {
      href: `/dashboard/chantiers/${chantier.id}/depenses`,
      icon: Receipt,
      label: "Dépenses",
    },
    {
      href: `/dashboard/chantiers/${chantier.id}/situations`,
      icon: FileText,
      label: "Situations",
    },
    {
      href: `/dashboard/chantiers/${chantier.id}/indicateurs`,
      icon: BarChart3,
      label: "Bilan",
    },
  ].filter(
    ({ label }) =>
      !isConducteur || (label !== "Bilan" && label !== "Ouvriers"),
  );

  return (
    <div
      className={`grid divide-x divide-[#DEDED6] ${
        isConducteur ? "grid-cols-3" : "grid-cols-5"
      }`}
    >
      {links.map(({ href, icon: Icon, label }) =>
        chantier.montantsTachesCoherents ||
        (label !== "Dépenses" && label !== "Situations") ? (
          <Link
            key={label}
            href={href}
            className="flex min-w-0 flex-col items-center gap-1 py-3 text-[11px] font-medium text-[#74766E] transition-colors hover:bg-[#F5EDE7] hover:text-[#252823] focus-visible:z-10 focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#D86E3B]"
          >
            <Icon className="size-3.5" />
            <span className="max-w-full truncate px-1">{label}</span>
          </Link>
        ) : (
          <span
            key={label}
            aria-disabled="true"
            title="Corrigez les montants des tâches pour accéder à cette rubrique."
            className="flex min-w-0 cursor-not-allowed flex-col items-center gap-1 bg-[#F6F5F1] py-3 text-[11px] font-medium text-[#74766E]"
          >
            <Icon className="size-3.5" />
            <span className="max-w-full truncate px-1">{label}</span>
          </span>
        ),
      )}
    </div>
  );
}
