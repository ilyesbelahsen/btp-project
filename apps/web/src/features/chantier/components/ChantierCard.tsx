"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import Link from "next/link";
import {
  BarChart3,
  Building2,
  CheckCircle,
  Euro,
  FileText,
  ListChecks,
  MapPin,
  Pencil,
  Receipt,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useDeleteChantier,
  useTerminerChantier,
} from "@/features/chantier/hooks/useChantiers";
import type { Chantier } from "@/features/chantier/types";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { canManageBusiness } from "@/lib/permissions";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  EN_COURS: {
    label: "En cours",
    className: "border border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  TERMINE: {
    label: "Terminé",
    className: "border border-[#DEDED6] bg-[#EAE9E3] text-[#41443D]",
  },
  EN_PAUSE: {
    label: "En pause",
    className: "border border-amber-200 bg-amber-50 text-amber-800",
  },
  ANNULE: {
    label: "Annulé",
    className: "border border-red-200 bg-red-50 text-red-800",
  },
};

function formatEur(value: number | null): string {
  if (value === null) return "—";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getApiErrorMessage(error: unknown) {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (message) return message;
  }
  return "Impossible de clôturer le chantier. Vérifiez l’avancement des tâches.";
}

export function ChantierCard({ chantier }: { chantier: Chantier }) {
  const { user } = useAuthStore();
  const canManage = canManageBusiness(user?.role);
  const [confirmation, setConfirmation] = useState<
    "terminer" | "supprimer" | null
  >(null);
  const terminer = useTerminerChantier();
  const supprimer = useDeleteChantier();
  const status = STATUS_CONFIG[chantier.status] ?? STATUS_CONFIG.EN_COURS;
  const links = [
    [`/dashboard/chantiers/${chantier.id}/taches`, ListChecks, "Tâches"],
    [`/dashboard/chantiers/${chantier.id}/ouvriers`, Users, "Ouvriers"],
    [`/dashboard/chantiers/${chantier.id}/depenses`, Receipt, "Dépenses"],
    [`/dashboard/chantiers/${chantier.id}/situations`, FileText, "Situations"],
    [`/dashboard/chantiers/${chantier.id}/indicateurs`, BarChart3, "Bilan"],
  ] as const;
  const visibleLinks = links.filter(([, , label]) =>
    user?.role === "CONDUCTEUR"
      ? label !== "Bilan" && label !== "Ouvriers"
      : true,
  );

  return (
    <div className="flex min-h-[276px] flex-col rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="rounded-md bg-[#F5EDE7] p-1.5 text-[#D86E3B]">
              <Building2 className="size-4" />
            </div>
            <h3 className="truncate text-sm font-semibold leading-tight tracking-[-0.02em] text-[#252823]">
              {chantier.name}
            </h3>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-[4px] px-2 py-1 text-[11px] font-semibold",
              status.className,
            )}
          >
            {status.label}
          </span>
        </div>
        {chantier.client && (
          <p className="truncate pl-9 text-xs font-medium text-[#74766E]">
            {chantier.client}
          </p>
        )}
        <div className="flex items-center gap-1.5 pl-9 text-xs text-[#74766E]">
          <MapPin className="size-3 shrink-0" />
          <span className="truncate">{chantier.address}</span>
        </div>
      </div>
      <div className="flex items-center justify-between border-y border-[#DEDED6] bg-[#ECEBE5] px-5 py-3">
        <div className="flex items-center gap-1.5 text-sm font-semibold tabular-nums text-[#252823]">
          <Euro className="size-3.5 text-[#D86E3B]" />
          {formatEur(chantier.prixVenteHT)}
        </div>
        <div className="text-right text-[11px] text-[#74766E]">
          <div>Coef. {chantier.coefficient.toLocaleString("fr-FR")}</div>
          <div>Marge {formatEur(chantier.marge)}</div>
        </div>
        {chantier.zoneCategorie && (
          <span className="rounded-sm bg-[#DEDED6] px-2 py-1 text-[11px] font-medium text-[#41443D]">
            Zone {chantier.zoneCategorie}
          </span>
        )}
      </div>
      <div
        className={cn(
          "grid divide-x divide-[#DEDED6]",
          user?.role === "CONDUCTEUR" ? "grid-cols-3" : "grid-cols-5",
        )}
      >
        {visibleLinks.map(([href, Icon, label]) => (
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
          )
        ))}
      </div>
      {canManage && chantier.status === "EN_COURS" && (
        <div className="border-t border-[#DEDED6]">
          {confirmation === null && (
            <div className="flex items-center justify-end gap-1 border-t border-[#DEDED6] px-3 py-2">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="h-9 gap-1.5 rounded-[4px] px-2 text-xs text-[#41443D] hover:bg-[#EAE9E3]"
              >
                <Link href={`/dashboard/chantiers/${chantier.id}/modifier`}>
                  <Pencil className="size-3.5" />
                  Modifier
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 gap-1.5 rounded-[4px] px-2 text-xs text-amber-800 hover:bg-amber-50"
                onClick={() => setConfirmation("terminer")}
              >
                <CheckCircle className="size-3.5" />
                Terminer
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-9 rounded-[4px] hover:bg-[#EAE9E3] hover:text-destructive"
                onClick={() => setConfirmation("supprimer")}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          )}
          {confirmation && (
            <div
              className={cn(
                "flex flex-wrap items-center justify-between gap-2 border-t border-[#DEDED6] px-3 py-2.5",
                confirmation === "terminer"
                  ? "bg-amber-50"
                  : "bg-destructive/5",
              )}
            >
              <p
                className={cn(
                  "text-xs",
                  confirmation === "terminer"
                    ? "text-amber-700"
                    : "text-destructive",
                )}
              >
                {confirmation === "terminer"
                  ? "Clôturer définitivement ce chantier ?"
                  : "Supprimer ce chantier et toutes ses données ?"}
              </p>
              {terminer.isError && confirmation === "terminer" && (
                <p className="w-full text-xs text-destructive">
                  {getApiErrorMessage(terminer.error)}
                </p>
              )}
              <div className="flex gap-1">
                <Button
                  variant={
                    confirmation === "supprimer" ? "destructive" : "default"
                  }
                  size="sm"
                  disabled={terminer.isPending || supprimer.isPending}
                  onClick={() => {
                    if (confirmation === "terminer") {
                      terminer.mutate(chantier.id, {
                        onSuccess: () => setConfirmation(null),
                      });
                      return;
                    }
                    supprimer.mutate(chantier.id, {
                      onSettled: () => setConfirmation(null),
                    });
                  }}
                >
                  {confirmation === "terminer" ? "Confirmer" : "Supprimer"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmation(null)}
                >
                  Annuler
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
