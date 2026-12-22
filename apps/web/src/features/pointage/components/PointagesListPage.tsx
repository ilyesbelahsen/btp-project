"use client";

import { useState } from "react";
import { Search, ShieldCheck, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useOuvriers } from "@/features/ouvriers/hooks/useOuvriers";
import { PointageDetailsDialog } from "@/features/pointage/components/PointageDetailsDialog";
import { PointageFilters } from "@/features/pointage/components/PointageFilters";
import { PointageWorkerRow } from "@/features/pointage/components/PointageWorkerRow";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  usePointagesDesktop,
  useValiderBatch,
} from "@/features/pointage/hooks/usePointages";
import type {
  PointageDesktop,
  PointageFiltres,
} from "@/features/pointage/types";
import { useAuthStore } from "@/stores/auth.store";
import { canManageBusiness } from "@/lib/permissions";
import {
  deriveWorkerPointageStatuses,
  type WorkerPointageStatus,
} from "@/features/pointage/worker-pointage-status";

export function PointagesListPage() {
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
  const { user } = useAuthStore();
  const canManage = canManageBusiness(user?.role);
  const pointagesByWorker = new Map<string, PointageDesktop[]>();

  for (const pointage of pointagesQuery.data ?? []) {
    const workerPointages = pointagesByWorker.get(pointage.user.id) ?? [];
    workerPointages.push(pointage);
    pointagesByWorker.set(pointage.user.id, workerPointages);
  }

  const ouvriers = (ouvriersQuery.data ?? [])
    .map((ouvrier) => {
      const pointages = pointagesByWorker.get(ouvrier.id) ?? [];
      return {
        id: ouvrier.id,
        firstName: ouvrier.firstName,
        lastName: ouvrier.lastName,
        pointages,
        statuses: deriveWorkerPointageStatuses(pointages),
      };
    })
    .filter((ouvrier) => {
      if (ouvrier.pointages.length === 0) return false;
      const name = `${ouvrier.lastName} ${ouvrier.firstName}`.toLocaleLowerCase(
        "fr",
      );
      const matchesName = name.includes(
        recherche.trim().toLocaleLowerCase("fr"),
      );
      return (
        matchesName &&
        (statutFiltre === "TOUS" || ouvrier.statuses.includes(statutFiltre))
      );
    })
    .sort((left, right) => left.lastName.localeCompare(right.lastName, "fr"));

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

  const isLoading = pointagesQuery.isLoading || ouvriersQuery.isLoading;
  const isError = pointagesQuery.isError || ouvriersQuery.isError;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Suivi des heures"
          title="Pointages par ouvrier"
          description={
            isLoading
              ? "Chargement des ouvriers…"
              : `${ouvriers.length} ouvrier${ouvriers.length === 1 ? "" : "s"} affiché${ouvriers.length === 1 ? "" : "s"}`
          }
        />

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
              onChange={(event) => setRecherche(event.target.value)}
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
              setStatutFiltre(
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
          <PointageFilters
            filtres={filtres}
            onFiltresChange={setFiltres}
          />
        </section>

        {successMessage && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            {successMessage}
          </div>
        )}

        <section className="space-y-2" aria-label="Liste des ouvriers">
          {isLoading && (
            <>
              <PointageWorkerSkeleton />
              <PointageWorkerSkeleton />
              <PointageWorkerSkeleton />
            </>
          )}
          {isError && (
            <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Impossible de charger les ouvriers ou leurs pointages.
            </p>
          )}
          {!isLoading && !isError && ouvriers.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] py-16 text-center">
              <div className="rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
                <Users aria-hidden="true" className="size-7" />
              </div>
              <p className="text-sm font-medium text-[#41443D]">
                Aucun ouvrier ne correspond aux filtres.
              </p>
            </div>
          )}
          {!isLoading &&
            !isError &&
            ouvriers.map((ouvrier) => (
              <PointageWorkerRow
                key={ouvrier.id}
                worker={ouvrier}
                onClick={() => setSelectedWorkerId(ouvrier.id)}
              />
            ))}
        </section>
      </div>

      {selectedWorker && (
        <PointageDetailsDialog
          worker={selectedWorker}
          pointages={selectedPointages}
          canManage={canManage}
          selectedIds={selectedIds}
          pendingSelectedCount={pendingSelectedCount}
          isBatchPending={validerBatchMutation.isPending}
          onClose={closeDetails}
          onToggleSelect={toggleSelect}
          onValidateBatch={handleValiderBatch}
        />
      )}
    </div>
  );
}

function PointageWorkerSkeleton() {
  return (
    <div className="flex animate-pulse items-center justify-between rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4 py-4 motion-reduce:animate-none">
      <div className="space-y-2">
        <div className="h-4 w-44 rounded bg-[#EAE9E3]" />
        <div className="h-3 w-28 rounded bg-[#EEEDE7]" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-24 rounded-[4px] bg-[#EAE9E3]" />
        <div className="h-6 w-20 rounded-[4px] bg-[#EEEDE7]" />
      </div>
    </div>
  );
}
