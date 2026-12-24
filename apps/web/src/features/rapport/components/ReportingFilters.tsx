import { Input } from "@/components/ui/input";
import type { ReportingChantier } from "@/features/rapport/reporting.types";
import type { ReportingPreset } from "@/features/rapport/reporting-navigation";
import {
  formatDate,
  reportingPresets,
} from "@/features/rapport/reporting.utils";
import { cn } from "@/lib/utils";

type ReportingFiltersProps = {
  preset: ReportingPreset;
  dateFrom: string;
  dateTo: string;
  chantierId: string;
  chantiers: ReportingChantier[];
  onPresetChange: (preset: ReportingPreset) => void;
  onDateFromChange: (date: string) => void;
  onDateToChange: (date: string) => void;
  onChantierChange: (chantierId: string) => void;
};

export function ReportingFilters({
  preset,
  dateFrom,
  dateTo,
  chantierId,
  chantiers,
  onPresetChange,
  onDateFromChange,
  onDateToChange,
  onChantierChange,
}: ReportingFiltersProps) {
  return (
    <section
      className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-5 sm:p-6"
      aria-label="Filtres du reporting"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
          Période du rapport
        </h2>
        <p className="text-xs leading-5 text-[#74766E]">
          Choisissez une période rapide ou définissez vos propres dates.
        </p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {reportingPresets.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={preset === option.value}
            onClick={() => onPresetChange(option.value)}
            className={cn(
              "flex min-h-16 flex-col items-start justify-center rounded-[4px] border px-3 py-2 text-left transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]",
              preset === option.value
                ? "border-[#D86E3B] bg-[#F5EDE7] text-[#252823]"
                : "border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#F6F5F1]",
            )}
          >
            <span className="text-sm font-medium">{option.label}</span>
            <span
              className={cn(
                "mt-0.5 text-xs",
                preset === option.value ? "text-[#41443D]" : "text-[#74766E]",
              )}
            >
              {option.description}
            </span>
          </button>
        ))}
      </div>
      {preset === "personnalisee" && (
        <div className="mt-4 grid gap-3 rounded-md bg-[#ECEBE5] p-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-[#41443D]">
            Date de début
            <Input
              type="date"
              className="mt-1 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
              value={dateFrom}
              max={dateTo}
              onChange={(event) => onDateFromChange(event.target.value)}
            />
          </label>
          <label className="text-xs font-medium text-[#41443D]">
            Date de fin
            <Input
              type="date"
              className="mt-1 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
              value={dateTo}
              min={dateFrom}
              onChange={(event) => onDateToChange(event.target.value)}
            />
          </label>
        </div>
      )}
      <div className="mt-4 flex flex-col gap-2 border-t border-[#DEDED6] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#74766E]" aria-live="polite">
          Données du {formatDate(dateFrom)} au {formatDate(dateTo)}
        </p>
        <label className="flex items-center gap-3 text-xs font-medium text-[#41443D]">
          Chantier
          <select
            className="h-10 min-w-48 rounded-[4px] border border-[#DEDED6] bg-[#FFFEFA] px-3 text-sm font-normal text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
            value={chantierId}
            onChange={(event) => onChantierChange(event.target.value)}
          >
            <option value="all">Tous les chantiers</option>
            {chantiers.map((chantier) => (
              <option key={chantier.id} value={chantier.id}>
                {chantier.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
