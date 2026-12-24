"use client";

import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ChantierStatus } from "@/features/chantier/types";

const STATUS_LABELS: Record<ChantierStatus, string> = {
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  EN_PAUSE: "En pause",
  ANNULE: "Annulé",
};

export function ChantierListFilters({
  search,
  status,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onReset,
}: {
  search: string;
  status: ChantierStatus | "";
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ChantierStatus | "") => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1 sm:max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#74766E]" />
        <Input
          aria-label="Rechercher un chantier"
          placeholder="Rechercher par nom, adresse ou client"
          className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] pl-9 shadow-none placeholder:text-[#74766E] focus-visible:ring-[#D86E3B]"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <Select
        aria-label="Filtrer par statut"
        className="h-11 w-full rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm text-[#252823] focus-visible:ring-[#D86E3B] sm:w-44"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as ChantierStatus | "")
        }
      >
        <option value="">Tous les statuts</option>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-11 shrink-0 gap-1.5 rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823]"
          onClick={onReset}
        >
          <RotateCcw className="size-3.5" />
          Réinitialiser
        </Button>
      )}
    </div>
  );
}
