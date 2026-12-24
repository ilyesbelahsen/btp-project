import { Select } from "@/components/ui/select";
import type { PaiePreviewRow } from "@/features/paie/types";

type PaiePreviewFiltersProps = {
  rows: PaiePreviewRow[];
  chantiers: string[];
  userFilter: string;
  chantierFilter: string;
  onUserFilterChange: (value: string) => void;
  onChantierFilterChange: (value: string) => void;
};

export function PaiePreviewFilters({
  rows,
  chantiers,
  userFilter,
  chantierFilter,
  onUserFilterChange,
  onChantierFilterChange,
}: PaiePreviewFiltersProps) {
  return (
    <section
      className="grid max-w-5xl gap-3 md:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)]"
      aria-label="Filtres de paie"
    >
      <div className="min-w-0">
        <label htmlFor="paie-worker-filter" className="sr-only">
          Filtrer par ouvrier
        </label>
        <Select
          id="paie-worker-filter"
          className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm text-[#41443D] shadow-none focus-visible:ring-[#D86E3B]"
          value={userFilter}
          onChange={(event) => onUserFilterChange(event.target.value)}
        >
          <option value="all">Tous les ouvriers</option>
          {rows.map((row) => (
            <option key={row.userId} value={row.userId}>
              {row.lastName.toUpperCase()} {row.firstName}
            </option>
          ))}
        </Select>
      </div>
      <div className="min-w-0">
        <label htmlFor="paie-chantier-filter" className="sr-only">
          Filtrer par chantier
        </label>
        <Select
          id="paie-chantier-filter"
          className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm text-[#41443D] shadow-none focus-visible:ring-[#D86E3B]"
          value={chantierFilter}
          onChange={(event) => onChantierFilterChange(event.target.value)}
        >
          <option value="all">Tous les chantiers</option>
          {chantiers.map((chantier) => (
            <option key={chantier} value={chantier}>
              {chantier}
            </option>
          ))}
        </Select>
      </div>
    </section>
  );
}
