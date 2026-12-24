"use client";

import { useState } from "react";
import { useOuvriers } from "@/features/ouvriers/hooks/useOuvriers";
import { useAuthStore } from "@/stores/auth.store";
import { canManageBusiness } from "@/lib/permissions";
import {
  usePointagesDesktop,
  useValiderBatch,
} from "@/features/pointage/hooks/usePointages";
import type { PointageFiltres } from "@/features/pointage/types";
import type { WorkerPointageStatus } from "@/features/pointage/worker-pointage-status";
import { groupPointagesByWorker, getVisiblePointageWorkers } from "@/features/pointage/pointages-list.utils";

export function usePointagesList() {
  const [filtres, setFiltres] = useState<PointageFiltres>({});
  const [recherche, setRecherche] = useState("");
  const [statutFiltre, setStatutFiltre] = useState<
    WorkerPointageStatus | "TOUS"
  >("TOUS");
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const pointagesQuery = usePointagesDesktop(filtres);
  const ouvriersQuery = useOuvriers();
  const validerBatchMutation = useValiderBatch();
  const user = useAuthStore((state) => state.user);
  const pointagesByWorker = groupPointagesByWorker(pointagesQuery.data ?? []);
  const ouvriers = getVisiblePointageWorkers({
    workers: ouvriersQuery.data ?? [],
    pointagesByWorker,
    search: recherche,
    statusFilter: statutFiltre,
  });
  const selectedWorker = ouvriersQuery.data?.find(
    (ouvrier) => ouvrier.id === selectedWorkerId,
  );
  const selectedPointages = selectedWorker
    ? (pointagesByWorker.get(selectedWorker.id) ?? [])
    : [];
  const pendingSelectedCount = selectedPointages.filter(
    (pointage) => pointage.status === "SOUMIS" && selectedIds.has(pointage.id),
  ).length;

  function toggleSelect(id: string) {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function closeDetails() {
    setSelectedWorkerId(null);
    setSelectedIds(new Set());
  }

  function handleValiderBatch() {
    const ids = [...selectedIds].filter((id) =>
      selectedPointages.some(
        (pointage) => pointage.id === id && pointage.status === "SOUMIS",
      ),
    );
    if (ids.length === 0) return;
    validerBatchMutation.mutate(ids, {
      onSuccess: ({ validated }) => {
        setSelectedIds(new Set());
        setSuccessMessage(
          `${validated} pointage${validated > 1 ? "s" : ""} validé${validated > 1 ? "s" : ""} avec succès.`,
        );
        window.setTimeout(() => setSuccessMessage(null), 4000);
      },
    });
  }

  return {
    canManage: canManageBusiness(user?.role),
    closeDetails,
    filtres,
    handleValiderBatch,
    isBatchPending: validerBatchMutation.isPending,
    isError: pointagesQuery.isError || ouvriersQuery.isError,
    isLoading: pointagesQuery.isLoading || ouvriersQuery.isLoading,
    ouvriers,
    pendingSelectedCount,
    recherche,
    selectedIds,
    selectedPointages,
    selectedWorker,
    setFiltres,
    setRecherche,
    setSelectedWorkerId,
    setStatutFiltre,
    statutFiltre,
    successMessage,
    toggleSelect,
  };
}
