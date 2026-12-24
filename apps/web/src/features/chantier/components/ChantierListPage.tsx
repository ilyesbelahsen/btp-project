"use client";

import { Building2, Plus, RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import dynamic from "next/dynamic";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import { ChantierCard } from "@/features/chantier/components/ChantierCard";
import type { ChantierStatus } from "@/features/chantier/types";
import { useAuthStore } from "@/stores/auth.store";
import { canManageBusiness } from "@/lib/permissions";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { PlanCapacityNotice } from "@/features/company/components/PlanCapacityNotice";

const CreateChantierForm = dynamic(
  () =>
    import("@/features/chantier/components/CreateChantierForm").then(
      (module) => module.CreateChantierForm,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-[#74766E]">
        Chargement du formulaire…
      </p>
    ),
  },
);

const CHANTIER_STATUS_LABELS: Record<ChantierStatus, string> = {
  EN_COURS: "En cours",
  TERMINE: "Terminé",
  EN_PAUSE: "En pause",
  ANNULE: "Annulé",
};

function ChantierCardSkeleton() {
  return (
    <div className="h-[276px] animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <div className="space-y-3 p-5">
        <div className="flex justify-between gap-3">
          <div className="h-4 w-36 rounded bg-[#EAE9E3]" />
          <div className="h-5 w-16 rounded-sm bg-[#EAE9E3]" />
        </div>
        <div className="h-3 w-48 rounded bg-[#EAE9E3]" />
        <div className="h-3 w-56 rounded bg-[#EAE9E3]" />
      </div>
      <div className="mt-8 h-12 border-y border-[#DEDED6] bg-[#ECEBE5]" />
      <div className="mt-12 h-10 bg-[#EAE9E3]" />
    </div>
  );
}

export function ChantierListPage() {
  const { data: chantiers, isLoading, isError } = useChantiers();
  const plan = useCompanyPlan();
  const { user } = useAuthStore();
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState<ChantierStatus | "">("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const canManage = canManageBusiness(user?.role);
  const chantierLimitReached =
    plan.data?.limits.activeChantiers !== null &&
    plan.data !== undefined &&
    plan.data.usage.activeChantiers >= plan.data.limits.activeChantiers;
  const count = chantiers?.length ?? 0;
  const chantiersFiltres = chantiers?.filter((chantier) => {
    const terme = recherche.trim().toLocaleLowerCase();
    const correspondAuTexte =
      !terme ||
      [chantier.name, chantier.address, chantier.client]
        .filter((champ): champ is string => Boolean(champ))
        .some((champ) => champ.toLocaleLowerCase().includes(terme));

    return correspondAuTexte && (!statut || chantier.status === statut);
  });
  const hasActiveFilters = recherche.trim().length > 0 || Boolean(statut);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px] space-y-8">
        <PageHeader
          eyebrow="Activité terrain"
          title="Chantiers"
          description={count ? `${count} chantier(s)` : "Gérez vos chantiers"}
          action={
            canManage ? (
              <Button
                size="sm"
                disabled={chantierLimitReached}
                title={
                  chantierLimitReached
                    ? "Limite de chantiers du forfait atteinte"
                    : undefined
                }
                className="min-h-11 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823] focus-visible:ring-[#D86E3B]"
                onClick={() => setIsCreateOpen(true)}
              >
                <Plus className="size-4" />
                Nouveau chantier
              </Button>
            ) : undefined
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
          <PlanCapacityNotice plan={plan.data} resource="activeChantiers" />
        )}
        {isError && (
          <p className="rounded-lg border border-red-200 bg-[#FFFEFA] px-4 py-3 text-sm text-red-700">
            Impossible de charger les chantiers.
          </p>
        )}
        {!isLoading && !isError && count > 0 && (
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1 sm:max-w-md">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#74766E]" />
              <Input
                aria-label="Rechercher un chantier"
                placeholder="Rechercher par nom, adresse ou client"
                className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] pl-9 shadow-none placeholder:text-[#74766E] focus-visible:ring-[#D86E3B]"
                value={recherche}
                onChange={(event) => setRecherche(event.target.value)}
              />
            </div>
            <Select
              aria-label="Filtrer par statut"
              className="h-11 w-full rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm text-[#252823] focus-visible:ring-[#D86E3B] sm:w-44"
              value={statut}
              onChange={(event) =>
                setStatut(event.target.value as ChantierStatus | "")
              }
            >
              <option value="">Tous les statuts</option>
              {Object.entries(CHANTIER_STATUS_LABELS).map(([status, label]) => (
                <option key={status} value={status}>
                  {label}
                </option>
              ))}
            </Select>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-11 shrink-0 gap-1.5 rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823]"
                onClick={() => {
                  setRecherche("");
                  setStatut("");
                }}
              >
                <RotateCcw className="size-3.5" />
                Réinitialiser
              </Button>
            )}
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            <>
              <ChantierCardSkeleton />
              <ChantierCardSkeleton />
              <ChantierCardSkeleton />
            </>
          ) : isError ? null : !count ? (
            <div className="col-span-full flex flex-col items-center justify-center rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-16 text-center">
              <div className="mb-4 rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
                <Building2 className="size-7" />
              </div>
              <p className="text-sm font-medium text-[#252823]">
                Aucun chantier pour le moment
              </p>
              {canManage && (
                <Button
                  size="sm"
                  disabled={chantierLimitReached}
                  className="mt-4"
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus className="size-4" />
                  Créer le premier chantier
                </Button>
              )}
            </div>
          ) : chantiersFiltres?.length === 0 ? (
            <div className="col-span-full rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-12 text-center">
              <p className="text-sm font-medium text-[#252823]">
                Aucun chantier ne correspond à vos filtres.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setRecherche("");
                  setStatut("");
                }}
              >
                Effacer les filtres
              </Button>
            </div>
          ) : (
            chantiersFiltres?.map((chantier) => (
              <ChantierCard key={chantier.id} chantier={chantier} />
            ))
          )}
        </div>
      </div>
      {isCreateOpen && (
        <EntityDialog
          title="Nouveau chantier"
          description="Renseignez les informations du chantier."
          size="xl"
          tone="paper"
          onClose={() => setIsCreateOpen(false)}
        >
          <CreateChantierForm
            onCreated={() => setIsCreateOpen(false)}
            onCancel={() => setIsCreateOpen(false)}
          />
        </EntityDialog>
      )}
    </div>
  );
}
