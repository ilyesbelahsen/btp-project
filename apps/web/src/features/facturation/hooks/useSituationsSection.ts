"use client";

import { useState } from "react";
import { useChantier } from "@/features/chantier/hooks/useChantiers";
import { useTachesChantier } from "@/features/chantier/hooks/useTachesChantier";
import {
  useRetourGarantie,
  useSituations,
} from "@/features/facturation/hooks/useSituations";
import {
  currentPeriod,
} from "@/features/facturation/components/situation-formatters";

export function useSituationsSection(
  chantierId: string,
  initialPeriod?: string,
) {
  const [period, setPeriod] = useState<string | null>(initialPeriod ?? null);
  const chantierQuery = useChantier(chantierId);
  const situationsQuery = useSituations(chantierId);
  const tasksQuery = useTachesChantier(chantierId);
  const returnQuery = useRetourGarantie(chantierId);
  const chantier = chantierQuery.data;
  const situations = situationsQuery.data ?? [];
  const tasks = tasksQuery.data ?? [];
  const returnStatus = returnQuery.data;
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
        .sort((first, second) => first.periode.localeCompare(second.periode))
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
  const progressCeilingPeriod = progressCeilingSituation?.periode.slice(0, 7);
  const isPeriodBlocked = Boolean(
    progressCeilingPeriod && selectedPeriod > progressCeilingPeriod,
  );
  const previous = visibleSituations.find(
    (situation) =>
      situation.periode.slice(0, 7) < selectedPeriod &&
      situation.statut === "VALIDEE",
  );

  return {
    canGoBack: Boolean(startPeriod && selectedPeriod > startPeriod),
    hasError:
      chantierQuery.isError ||
      !chantier ||
      !startPeriod ||
      situationsQuery.isError ||
      tasksQuery.isError,
    isLoading:
      chantierQuery.isLoading ||
      situationsQuery.isLoading ||
      tasksQuery.isLoading ||
      returnQuery.isLoading,
    isPeriodBlocked,
    isReturnError: returnQuery.isError,
    previous,
    progressCeilingPeriod,
    retryReturnStatus: returnQuery.refetch,
    returnStatus,
    selected,
    selectedPeriod,
    setPeriod,
    tasks,
    visibleSituations,
  };
}
