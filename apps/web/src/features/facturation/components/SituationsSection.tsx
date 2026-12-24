"use client";

import { ReturnGuaranteePanel } from "@/features/facturation/components/ReturnGuaranteePanel";
import { SituationEditor } from "@/features/facturation/components/SituationEditor";
import { SituationHistory } from "@/features/facturation/components/SituationHistory";
import { SituationProcess } from "@/features/facturation/components/SituationProcess";
import { Button } from "@/components/ui/button";
import {
  formatMonth,
  shiftPeriod,
} from "@/features/facturation/components/situation-formatters";
import { SituationPeriodHeader } from "@/features/facturation/components/SituationPeriodHeader";
import { useSituationsSection } from "@/features/facturation/hooks/useSituationsSection";

export function SituationsSection({
  chantierId,
  initialPeriod,
}: {
  chantierId: string;
  initialPeriod?: string;
}) {
  const section = useSituationsSection(chantierId, initialPeriod);

  if (section.isLoading) {
    return (
      <div
        role="status"
        className="h-64 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
      />
    );
  }

  if (
    section.hasError
  ) {
    return (
      <section
        role="alert"
        className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700"
      >
        Impossible de charger les données de situation du chantier.
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <SituationPeriodHeader
        period={section.selectedPeriod}
        canGoBack={section.canGoBack}
        canGoForward={
          !(
            section.progressCeilingPeriod &&
            section.selectedPeriod >= section.progressCeilingPeriod
          )
        }
        onPrevious={() =>
          section.setPeriod(
            shiftPeriod(section.selectedPeriod, -1),
          )
        }
        onNext={() =>
          section.setPeriod(
            shiftPeriod(section.selectedPeriod, 1),
          )
        }
      />

      {section.isPeriodBlocked ? (
        <section
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 p-4"
        >
          <h2 className="text-sm font-semibold text-amber-950">
            Période verrouillée
          </h2>
          <p className="mt-1 text-sm text-amber-900">
            Toutes les tâches ont atteint le plafond de{" "}
            {(section.returnStatus?.avancementMax ?? 100).toLocaleString("fr-FR")} % en{" "}
            {formatMonth(section.progressCeilingPeriod ?? section.selectedPeriod)}. Aucune
            situation ne peut être créée après cette période.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 rounded-[4px] border-amber-300 bg-white text-amber-950"
            onClick={() =>
              section.setPeriod(
                section.progressCeilingPeriod ?? section.selectedPeriod,
              )
            }
          >
            Voir la dernière période autorisée
          </Button>
        </section>
      ) : (
        <>
          <SituationProcess situation={section.selected} />
          <SituationEditor
            key={`${section.selectedPeriod}-${section.selected?.id ?? "nouvelle"}-${section.previous?.id ?? "sans-precedent"}-${section.selected?.statut ?? ""}-${section.tasks.length}-${section.returnStatus?.avancementMax ?? "chargement"}`}
            chantierId={chantierId}
            period={section.selectedPeriod}
            selected={section.selected}
            previous={section.previous}
            tasks={section.tasks}
            avancementMax={section.returnStatus?.avancementMax ?? 100}
            rulesAvailable={Boolean(section.returnStatus)}
            isFinalized={Boolean(section.returnStatus?.facture)}
          />
        </>
      )}
      <ReturnGuaranteePanel
        key={`${section.returnStatus?.facture?.id ?? "sans-facture"}-${section.returnStatus?.facture?.montantEncaisse ?? 0}-${section.returnStatus?.facture?.statut ?? ""}`}
        chantierId={chantierId}
        period={
          section.isPeriodBlocked
            ? (section.progressCeilingPeriod ?? section.selectedPeriod)
            : section.selectedPeriod
        }
        status={section.returnStatus}
        isLoading={false}
        isError={section.isReturnError}
        onRetry={() => void section.retryReturnStatus()}
      />
      <SituationHistory situations={section.visibleSituations} />
    </div>
  );
}
