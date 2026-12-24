import { Users } from "lucide-react";
import type {
  PaiePreviewIndemnite,
  PaiePreviewRow,
} from "@/features/paie/types";
import { PaieRow } from "@/features/paie/components/PaieRow";
import { PaiePreviewTableHeader } from "@/features/paie/components/PaiePreviewTableHeader";

type PaiePreviewResultsProps = {
  isLoading: boolean;
  isError: boolean;
  rows: PaiePreviewRow[];
  zones: number[];
  collapsedZones: number[];
  onToggleZone: (zone: number) => void;
  indemnites: PaiePreviewIndemnite[];
  collapsedIndemnites: string[];
  expandedIndemnites: string[];
  onToggleIndemnite: (id: string) => void;
};

export function PaiePreviewResults({
  isLoading,
  isError,
  rows,
  zones,
  collapsedZones,
  onToggleZone,
  indemnites,
  collapsedIndemnites,
  expandedIndemnites,
  onToggleIndemnite,
}: PaiePreviewResultsProps) {
  if (isLoading) {
    return (
      <p className="rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-8 text-center text-sm text-[#74766E]">
        Chargement…
      </p>
    );
  }

  if (isError) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        Impossible de charger les données de paie.
      </p>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-10 text-center">
        <Users className="mx-auto h-8 w-8 text-[#D86E3B]" />
        <p className="mt-2 text-sm text-[#74766E]">
          Aucun pointage validé sur cette période.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Détail de la paie par ouvrier"
      className="overflow-x-auto rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
    >
      <table className="w-full min-w-max text-sm">
        <PaiePreviewTableHeader
          zones={zones}
          collapsedZones={collapsedZones}
          onToggleZone={onToggleZone}
          indemnites={indemnites}
          expandedIndemnites={expandedIndemnites}
          onToggleIndemnite={onToggleIndemnite}
        />
        <tbody>
          {rows.map((row) => (
            <PaieRow
              key={row.userId}
              row={row}
              zones={zones}
              collapsedZones={collapsedZones}
              indemnites={indemnites}
              collapsedIndemnites={collapsedIndemnites}
            />
          ))}
        </tbody>
      </table>
    </section>
  );
}
