import { Fragment } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaiePreviewIndemnite } from "@/features/paie/types";

type PaiePreviewTableHeaderProps = {
  zones: number[];
  collapsedZones: number[];
  onToggleZone: (zone: number) => void;
  indemnites: PaiePreviewIndemnite[];
  expandedIndemnites: string[];
  onToggleIndemnite: (id: string) => void;
};

export function PaiePreviewTableHeader({
  zones,
  collapsedZones,
  onToggleZone,
  indemnites,
  expandedIndemnites,
  onToggleIndemnite,
}: PaiePreviewTableHeaderProps) {
  const hasExpandedIndemnites = indemnites.some(({ id }) =>
    expandedIndemnites.includes(id),
  );

  return (
    <thead className="bg-[#ECEBE5] text-xs font-semibold uppercase tracking-[0.08em] text-[#41443D]">
      <tr>
        <th
          rowSpan={hasExpandedIndemnites ? 2 : 1}
          className="px-4 py-3 text-left"
        >
          Ouvrier
        </th>
        <th
          rowSpan={hasExpandedIndemnites ? 2 : 1}
          className="min-w-40 whitespace-nowrap px-4 py-3 text-right"
        >
          Heures validées totales
        </th>
        {zones.map((zone) => {
          const isCollapsed = collapsedZones.includes(zone);
          return (
            <th
              key={zone}
              rowSpan={hasExpandedIndemnites ? 2 : 1}
              className={
                isCollapsed
                  ? "w-[76px] min-w-[76px] border-l border-[#DEDED6] px-1.5 py-2 text-center"
                  : "min-w-36 border-l border-[#DEDED6] px-4 py-3 text-right"
              }
            >
              <button
                type="button"
                aria-expanded={!isCollapsed}
                aria-label={`${isCollapsed ? "Développer" : "Réduire"} la colonne Zone ${zone}`}
                title={`${isCollapsed ? "Développer" : "Réduire"} la colonne Zone ${zone}`}
                className="inline-flex min-h-8 items-center gap-1 rounded-[4px] px-1.5 text-inherit transition-colors hover:bg-[#F6F5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
                onClick={() => onToggleZone(zone)}
              >
                {isCollapsed ? (
                  <>
                    <span className="font-mono text-[10px]">Z{zone}</span>
                    <ChevronRight aria-hidden="true" className="size-3" />
                  </>
                ) : (
                  <>
                    <span>Zone {zone}</span>
                    <ChevronLeft aria-hidden="true" className="size-3" />
                  </>
                )}
              </button>
              {!isCollapsed && (
                <span className="mt-1 block font-normal normal-case tracking-normal text-[#74766E]">
                  Heures pointées
                </span>
              )}
            </th>
          );
        })}
        {indemnites.map((indemnite, index) => {
          const isCollapsed = !expandedIndemnites.includes(indemnite.id);
          return (
            <th
              key={indemnite.id}
              colSpan={isCollapsed ? 1 : 2}
              rowSpan={isCollapsed && hasExpandedIndemnites ? 2 : 1}
              title={indemnite.libelle}
              className={
                isCollapsed
                  ? "w-[76px] min-w-[76px] border-l border-[#DEDED6] px-1.5 py-2 text-center"
                  : "min-w-52 border-l border-[#DEDED6] px-4 py-3 text-center"
              }
            >
              <button
                type="button"
                aria-expanded={!isCollapsed}
                aria-label={`${isCollapsed ? "Développer" : "Réduire"} la colonne ${indemnite.libelle}`}
                title={`${isCollapsed ? "Développer" : "Réduire"} ${indemnite.libelle}`}
                className="inline-flex min-h-8 max-w-full items-center justify-center gap-1 rounded-[4px] px-1.5 text-inherit transition-colors hover:bg-[#F6F5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
                onClick={() => onToggleIndemnite(indemnite.id)}
              >
                {isCollapsed ? (
                  <>
                    <span className="font-mono text-[10px]">I{index + 1}</span>
                    <ChevronRight aria-hidden="true" className="size-3" />
                  </>
                ) : (
                  <>
                    <span className="truncate">{indemnite.libelle}</span>
                    <ChevronLeft
                      aria-hidden="true"
                      className="size-3 shrink-0"
                    />
                  </>
                )}
              </button>
            </th>
          );
        })}
      </tr>
      {hasExpandedIndemnites && (
        <tr className="border-t border-[#DEDED6] bg-[#F6F5F1] text-[11px]">
          {indemnites
            .filter(({ id }) => expandedIndemnites.includes(id))
            .map((indemnite) => (
              <Fragment key={indemnite.id}>
                <th className="border-l border-[#DEDED6] px-3 py-2 text-right font-medium text-[#74766E]">
                  Quantité
                </th>
                <th className="px-3 py-2 text-right font-medium text-[#74766E]">
                  Prix unitaire
                </th>
              </Fragment>
            ))}
        </tr>
      )}
    </thead>
  );
}
