"use client";

import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { PointageDetailsDialog } from "@/features/pointage/components/PointageDetailsDialog";
import { PointageWorkerFilters } from "@/features/pointage/components/PointageWorkerFilters";
import { PointageWorkersList } from "@/features/pointage/components/PointageWorkersList";
import { usePointagesList } from "@/features/pointage/hooks/usePointagesList";

export function PointagesListPage() {
  const page = usePointagesList();

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Suivi des heures"
          title="Pointages par ouvrier"
          description={
            page.isLoading
              ? "Chargement des ouvriers…"
              : `${page.ouvriers.length} ouvrier${page.ouvriers.length === 1 ? "" : "s"} affiché${page.ouvriers.length === 1 ? "" : "s"}`
          }
        />
        <PointageWorkerFilters
          filtres={page.filtres}
          recherche={page.recherche}
          statutFiltre={page.statutFiltre}
          onFiltresChange={page.setFiltres}
          onRechercheChange={page.setRecherche}
          onStatutChange={page.setStatutFiltre}
        />
        {page.successMessage && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            {page.successMessage}
          </div>
        )}
        <PointageWorkersList
          workers={page.ouvriers}
          isLoading={page.isLoading}
          isError={page.isError}
          onSelect={page.setSelectedWorkerId}
        />
      </div>
      {page.selectedWorker && (
        <PointageDetailsDialog
          worker={page.selectedWorker}
          pointages={page.selectedPointages}
          canManage={page.canManage}
          selectedIds={page.selectedIds}
          pendingSelectedCount={page.pendingSelectedCount}
          isBatchPending={page.isBatchPending}
          onClose={page.closeDetails}
          onToggleSelect={page.toggleSelect}
          onValidateBatch={page.handleValiderBatch}
        />
      )}
    </div>
  );
}
