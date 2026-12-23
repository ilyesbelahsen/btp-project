"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChantier } from "@/features/chantier/hooks/useChantiers";
import { useTachesChantier } from "@/features/chantier/hooks/useTachesChantier";
import {
  ReturnGuaranteePanel,
} from "@/features/facturation/components/ReturnGuaranteePanel";
import { SituationEditor } from "@/features/facturation/components/SituationEditor";
import { SituationHistory } from "@/features/facturation/components/SituationHistory";
import { SituationProcess } from "@/features/facturation/components/SituationProcess";
import {
  useRetourGarantie,
  useSituations,
} from "@/features/facturation/hooks/useSituations";
import {
  currentPeriod,
  formatMonth,
  shiftPeriod,
} from "@/features/facturation/components/situation-formatters";

export function SituationsSection({
  chantierId,
  initialPeriod,
}: {
  chantierId: string;
  initialPeriod?: string;
}) {
  const [period, setPeriod] = useState<string | null>(initialPeriod ?? null);
  const {
    data: chantier,
    isLoading: isChantierLoading,
    isError: isChantierError,
  } = useChantier(chantierId);
  const {
    data: situations = [],
    isLoading: isSituationsLoading,
    isError: isSituationsError,
  } = useSituations(chantierId);
  const {
    data: tasks = [],
    isLoading: isTasksLoading,
    isError: isTasksError,
  } = useTachesChantier(chantierId);
  const {
    data: returnStatus,
    isLoading: isReturnLoading,
    isError: isReturnError,
    refetch: retryReturnStatus,
  } = useRetourGarantie(chantierId);

  const startPeriod = chantier?.startDate.slice(0, 7);
  const selectedPeriod =
    startPeriod && period && period >= startPeriod
      ? period
      : (startPeriod ?? currentPeriod());
  const visibleSituations = startPeriod
    ? situations
        .filter((situation) => situation.periode.slice(0, 7) >= startPeriod)
        .sort((first, second) => second.periode.localeCompare(first.periode))
    : [];
  const selected = visibleSituations.find(
    (situation) => situation.periode.slice(0, 7) === selectedPeriod,
  );
  const progressCeilingSituation = returnStatus
    ? [...visibleSituations]
        .filter((situation) => situation.statut === "VALIDEE")
        .sort((first, second) =>
          first.periode.localeCompare(second.periode),
        )
        .find(
          (situation) =>
            tasks.length > 0 &&
            tasks.every((task) =>
              situation.lignes.some(
                (line) =>
                  line.tacheId === task.id &&
                  line.avancementCumule >= returnStatus.avancementMax,
              ),
            ),
        )
    : undefined;
  const progressCeilingPeriod =
    progressCeilingSituation?.periode.slice(0, 7);
  const isPeriodBlocked = Boolean(
    progressCeilingPeriod && selectedPeriod > progressCeilingPeriod,
  );
  const previous = visibleSituations.find(
    (situation) =>
      situation.periode.slice(0, 7) < selectedPeriod &&
      situation.statut === "VALIDEE",
  );
  const canGoBack = Boolean(startPeriod && selectedPeriod > startPeriod);
  const isLoading =
    isChantierLoading ||
    isSituationsLoading ||
    isTasksLoading ||
    isReturnLoading;

  if (isLoading) {
    return (
      <div
        role="status"
        className="h-64 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
      />
    );
  }

  if (
    isChantierError ||
    !chantier ||
    !startPeriod ||
    isSituationsError ||
    isTasksError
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
      <section className="flex flex-wrap items-end justify-between gap-4 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
            Période sélectionnée
          </p>
          <h2 className="mt-1 text-xl font-semibold capitalize tracking-[-0.035em] text-[#252823]">
            {formatMonth(selectedPeriod)}
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Une situation par mois, calculée à partir de l’avancement cumulé.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
            aria-label="Période précédente"
            disabled={!canGoBack}
            onClick={() => setPeriod(shiftPeriod(selectedPeriod, -1))}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
            aria-label="Période suivante"
            disabled={
              Boolean(
                progressCeilingPeriod &&
                  selectedPeriod >= progressCeilingPeriod,
              )
            }
            onClick={() => setPeriod(shiftPeriod(selectedPeriod, 1))}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </section>

      {isPeriodBlocked ? (
        <section
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 p-4"
        >
          <h2 className="text-sm font-semibold text-amber-950">
            Période verrouillée
          </h2>
          <p className="mt-1 text-sm text-amber-900">
            Toutes les tâches ont atteint le plafond de{" "}
            {(returnStatus?.avancementMax ?? 100).toLocaleString("fr-FR")} % en{" "}
            {formatMonth(progressCeilingPeriod ?? selectedPeriod)}. Aucune situation ne peut être
            créée après cette période.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 rounded-[4px] border-amber-300 bg-white text-amber-950"
            onClick={() =>
              setPeriod(progressCeilingPeriod ?? selectedPeriod)
            }
          >
            Voir la dernière période autorisée
          </Button>
        </section>
      ) : (
        <>
          <SituationProcess situation={selected} />
          <SituationEditor
            key={`${selectedPeriod}-${selected?.id ?? "nouvelle"}-${previous?.id ?? "sans-precedent"}-${selected?.statut ?? ""}-${tasks.length}-${returnStatus?.avancementMax ?? "chargement"}`}
            chantierId={chantierId}
            period={selectedPeriod}
            selected={selected}
            previous={previous}
            tasks={tasks}
            avancementMax={returnStatus?.avancementMax ?? 100}
            rulesAvailable={Boolean(returnStatus)}
            isFinalized={Boolean(returnStatus?.facture)}
          />
        </>
      )}
      <ReturnGuaranteePanel
        key={`${returnStatus?.facture?.id ?? "sans-facture"}-${returnStatus?.facture?.montantEncaisse ?? 0}-${returnStatus?.facture?.statut ?? ""}`}
        chantierId={chantierId}
        period={
          isPeriodBlocked
            ? (progressCeilingPeriod ?? selectedPeriod)
            : selectedPeriod
        }
        status={returnStatus}
        isLoading={false}
        isError={isReturnError}
        onRetry={() => void retryReturnStatus()}
      />
      <SituationHistory situations={visibleSituations} />
    </div>
  );
}
