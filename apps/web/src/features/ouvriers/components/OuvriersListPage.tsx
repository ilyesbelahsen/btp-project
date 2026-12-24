"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Search, Users, Plus } from "lucide-react";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { useOuvriers } from "@/features/ouvriers/hooks/useOuvriers";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { OuvrierRow } from "@/features/ouvriers/components/OuvrierRow";
import { OuvrierRowSkeleton } from "@/features/ouvriers/components/OuvrierRowSkeleton";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { PlanCapacityNotice } from "@/features/company/components/PlanCapacityNotice";

const CreateOuvrierPage = dynamic(
  () =>
    import("@/features/ouvriers/components/CreateOuvrierPage").then(
      (module) => module.CreateOuvrierPage,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-stone-500">
        Chargement du formulaire…
      </p>
    ),
  },
);

const OuvrierDetailPage = dynamic(
  () =>
    import("@/features/ouvriers/components/OuvrierDetailPage").then(
      (module) => module.OuvrierDetailPage,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-[#74766E]">
        Chargement de la fiche…
      </p>
    ),
  },
);

// ── Main page ──────────────────────────────────────────────────────────────

export function OuvriersListPage() {
  const { data: ouvriers, isLoading, isError } = useOuvriers();
  const plan = useCompanyPlan();
  const [recherche, setRecherche] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const nombreOuvriers = ouvriers?.length ?? 0;
  const workerLimitReached =
    plan.data?.limits.workers !== null &&
    plan.data !== undefined &&
    plan.data.usage.workers >= plan.data.limits.workers;
  const selectedWorker = ouvriers?.find(
    (ouvrier) => ouvrier.id === selectedWorkerId,
  );

  // CA2 : filtrage local par nom/prénom — données déjà en cache TanStack Query
  const ouvriersFiltres = ouvriers?.filter((o) => {
    if (!recherche.trim()) return true;
    const terme = recherche.toLowerCase();
    return (
      o.firstName.toLowerCase().includes(terme) ||
      o.lastName.toLowerCase().includes(terme)
    );
  });

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        {/* Header */}
        <PageHeader
          eyebrow="Équipe terrain"
          title="Ouvriers"
          description={
            nombreOuvriers
              ? `${nombreOuvriers} ouvrier${nombreOuvriers > 1 ? "s" : ""}`
              : "Équipe de l'entreprise"
          }
          action={
            <Button
              size="sm"
              disabled={workerLimitReached}
              title={
                workerLimitReached
                  ? "Limite d’ouvriers du forfait atteinte"
                  : undefined
              }
              className="h-11 rounded-[4px] bg-[#D86E3B] px-4 font-semibold text-[#FFFEFA] hover:bg-[#252823] focus-visible:ring-2 focus-visible:ring-[#D86E3B] focus-visible:ring-offset-2"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus className="size-4" />
              Nouvel ouvrier
            </Button>
          }
        />
        {plan.isError && (
          <p
            role="alert"
            className="rounded-md border border-red-200 bg-[#FFFEFA] px-4 py-3 text-sm text-red-700"
          >
            Impossible de charger les limites de votre forfait.
          </p>
        )}
        {plan.data && (
          <PlanCapacityNotice plan={plan.data} resource="workers" />
        )}

        {/* CA2 : recherche */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74766E]" />
          <Input
            placeholder="Rechercher par nom ou prénom…"
            className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] pl-9 shadow-none focus-visible:ring-[#D86E3B]"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>

        {/* Liste */}
        <div className="space-y-2">
          {isLoading && (
            <>
              <OuvrierRowSkeleton />
              <OuvrierRowSkeleton />
              <OuvrierRowSkeleton />
            </>
          )}

          {isError && (
            <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Impossible de charger les ouvriers.
            </p>
          )}

          {!isLoading && !isError && ouvriers?.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] py-16 text-center">
              <div className="rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
                <Users className="h-7 w-7" />
              </div>
              <p className="text-sm font-medium text-[#41443D]">
                Aucun ouvrier enregistré
              </p>
            </div>
          )}

          {!isLoading &&
            !isError &&
            nombreOuvriers > 0 &&
            ouvriersFiltres?.length === 0 && (
              <p className="rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] p-6 text-center text-sm text-[#74766E]">
                Aucun ouvrier ne correspond à &quot;{recherche}&quot;.
              </p>
            )}

          {ouvriersFiltres?.map((ouvrier) => (
            <OuvrierRow
              key={ouvrier.id}
              ouvrier={ouvrier}
              onClick={() => setSelectedWorkerId(ouvrier.id)}
            />
          ))}
        </div>
      </div>
      {isCreateOpen && (
        <EntityDialog
          title="Nouvel ouvrier"
          description="Informations administratives et contrat"
          size="lg"
          tone="paper"
          onClose={() => setIsCreateOpen(false)}
        >
          <CreateOuvrierPage inDialog onClose={() => setIsCreateOpen(false)} />
        </EntityDialog>
      )}
      {selectedWorker && (
        <EntityDialog
          title="Fiche ouvrier"
          description={`${selectedWorker.lastName.toLocaleUpperCase("fr")} ${selectedWorker.firstName}`}
          size="xl"
          tone="paper"
          onClose={() => setSelectedWorkerId(null)}
        >
          <OuvrierDetailPage
            ouvrierID={selectedWorker.id}
            inDialog
            onDeleted={() => setSelectedWorkerId(null)}
          />
        </EntityDialog>
      )}
    </div>
  );
}
