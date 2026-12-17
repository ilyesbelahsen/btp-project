"use client";

import { useState } from "react";
import { Search, ShieldCheck, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useOuvriers } from "@/features/ouvriers/hooks/useOuvriers";
import { PointageDetailsDialog } from "@/features/pointage/components/PointageDetailsDialog";
import { PointageFilters } from "@/features/pointage/components/PointageFilters";
import { PointageWorkerRow } from "@/features/pointage/components/PointageWorkerRow";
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
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
              Suivi des heures
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
              Pointages par ouvrier
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
              {isLoading
                ? "Chargement des ouvriers…"
                : `${ouvriers.length} ouvrier${ouvriers.length === 1 ? "" : "s"} affiché${ouvriers.length === 1 ? "" : "s"}`}
            </p>
          </div>
        </header>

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
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
            />
            <Input
              id="pointage-worker-search"
              value={recherche}
              onChange={(event) => setRecherche(event.target.value)}
              placeholder="Rechercher un ouvrier…"
              className="h-10 border-stone-200 bg-white pl-9 shadow-sm"
            />
          </div>
          <Select
            aria-label="Filtrer par statut"
            className="h-10 min-w-0 border-stone-200 bg-white shadow-sm"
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
            className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            {successMessage}
          </div>
        )}

        <section className="space-y-2.5" aria-label="Liste des ouvriers">
          {isLoading && (
            <>
              <PointageWorkerSkeleton />
              <PointageWorkerSkeleton />
              <PointageWorkerSkeleton />
            </>
          )}
          {isError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Impossible de charger les ouvriers ou leurs pointages.
            </p>
          )}
          {!isLoading && !isError && ouvriers.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-stone-300 bg-white py-16 text-center">
              <div className="rounded-full bg-orange-50 p-3 text-orange-700">
                <Users aria-hidden="true" className="size-7" />
              </div>
              <p className="text-sm font-medium text-stone-600">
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
    <div className="flex animate-pulse items-center justify-between rounded-lg border border-stone-200 bg-white px-4 py-4">
      <div className="space-y-2">
        <div className="h-4 w-44 rounded bg-stone-200" />
        <div className="h-3 w-28 rounded bg-stone-100" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-24 rounded-full bg-stone-200" />
        <div className="h-6 w-20 rounded-full bg-stone-100" />
      </div>
    </div>
  );
}
