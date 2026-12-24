"use client";

import {
  Building2,
  Euro,
  MapPin,
} from "lucide-react";
import { ChantierCardActions } from "@/features/chantier/components/ChantierCardActions";
import { ChantierCardNavigation } from "@/features/chantier/components/ChantierCardNavigation";
import type { Chantier } from "@/features/chantier/types";
import { canManageBusiness } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";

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

export function ChantierCard({ chantier }: { chantier: Chantier }) {
  const { user } = useAuthStore();
  const canManage = canManageBusiness(user?.role);
  const isConducteur = user?.role === "CONDUCTEUR";
  const status = STATUS_CONFIG[chantier.status] ?? STATUS_CONFIG.EN_COURS;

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
      <ChantierCardNavigation chantier={chantier} isConducteur={isConducteur} />
      {canManage && chantier.status === "EN_COURS" && (
        <ChantierCardActions chantierId={chantier.id} />
      )}
    </div>
  );
}
