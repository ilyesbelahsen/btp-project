"use client";

import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import type { PointageFiltres } from "@/features/pointage/types";
import { Select } from "@/components/ui/select";

type PointageFiltersProps = {
  filtres: PointageFiltres;
  onFiltresChange: (filtres: PointageFiltres) => void;
};

export function PointageFilters({
  filtres,
  onFiltresChange,
}: PointageFiltersProps) {
  function update(patch: Partial<PointageFiltres>) {
    onFiltresChange({ ...filtres, ...patch });
  }

  const { data: chantiers } = useChantiers();

  return (
    <Select
      className="h-11 min-w-0 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] shadow-none focus-visible:ring-[#D86E3B]"
      aria-label="Filtrer par chantier"
      value={filtres.chantierId ?? ""}
      onChange={(event) =>
        update({ chantierId: event.target.value || undefined })
      }
    >
      <option value="">Tous les chantiers</option>
      {chantiers?.map((chantier) => (
        <option key={chantier.id} value={chantier.id}>
          {chantier.name}
        </option>
      ))}
    </Select>
  );
}
