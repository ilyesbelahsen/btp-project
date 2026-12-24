"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PointageFilters } from "@/features/pointage/components/PointageFilters";
import type { PointageFiltres } from "@/features/pointage/types";
import type { WorkerPointageStatus } from "@/features/pointage/worker-pointage-status";

export function PointageWorkerFilters({
  filtres,
  recherche,
  statutFiltre,
  onFiltresChange,
  onRechercheChange,
  onStatutChange,
}: {
  filtres: PointageFiltres;
  recherche: string;
  statutFiltre: WorkerPointageStatus | "TOUS";
  onFiltresChange: (filtres: PointageFiltres) => void;
  onRechercheChange: (value: string) => void;
  onStatutChange: (value: WorkerPointageStatus | "TOUS") => void;
}) {
  return (
    <section
      className="grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3"
      aria-label="Filtres des pointages"
    >
      <div className="relative min-w-0">
        <label htmlFor="pointage-worker-search" className="sr-only">
          Rechercher un ouvrier
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#74766E]"
        />
        <Input
          id="pointage-worker-search"
          value={recherche}
          onChange={(event) => onRechercheChange(event.target.value)}
          placeholder="Rechercher un ouvrier…"
          className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] pl-9 shadow-none focus-visible:ring-[#D86E3B]"
        />
      </div>
      <Select
        aria-label="Filtrer par statut"
        className="h-11 min-w-0 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] shadow-none focus-visible:ring-[#D86E3B]"
        value={statutFiltre}
        onChange={(event) => {
          const value = event.target.value;
          onStatutChange(
            value === "A_VALIDER" ||
              value === "EN_COURS" ||
              value === "VALIDE"
              ? value
              : "TOUS",
          );
        }}
      >
        <option value="TOUS">Tous les statuts</option>
        <option value="A_VALIDER">À valider</option>
        <option value="EN_COURS">En cours</option>
        <option value="VALIDE">Validé</option>
      </Select>
      <PointageFilters filtres={filtres} onFiltresChange={onFiltresChange} />
    </section>
  );
}
