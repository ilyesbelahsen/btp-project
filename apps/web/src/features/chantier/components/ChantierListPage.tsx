"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import { ChantierCard } from "@/features/chantier/components/ChantierCard";
import type { ChantierStatus } from "@/features/chantier/types";
import { ChantierListFilters } from "@/features/chantier/components/ChantierListFilters";
import { CreateChantierDialog } from "@/features/chantier/components/CreateChantierDialog";
import {
  ChantierCardSkeleton,
  ChantierListEmptyState,
  ChantierListNoResults,
} from "@/features/chantier/components/ChantierListStates";
import { useAuthStore } from "@/stores/auth.store";
import { canManageBusiness } from "@/lib/permissions";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { PlanCapacityNotice } from "@/features/company/components/PlanCapacityNotice";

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
          <ChantierListFilters
            search={recherche}
            status={statut}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={setRecherche}
            onStatusChange={setStatut}
            onReset={() => {
              setRecherche("");
              setStatut("");
            }}
          />
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            <>
              <ChantierCardSkeleton />
              <ChantierCardSkeleton />
              <ChantierCardSkeleton />
            </>
          ) : isError ? null : !count ? (
            <ChantierListEmptyState
              canManage={canManage}
              createDisabled={chantierLimitReached}
              onCreate={() => setIsCreateOpen(true)}
            />
          ) : chantiersFiltres?.length === 0 ? (
            <ChantierListNoResults
              onReset={() => {
                setRecherche("");
                setStatut("");
              }}
            />
          ) : (
            chantiersFiltres?.map((chantier) => (
              <ChantierCard key={chantier.id} chantier={chantier} />
            ))
          )}
        </div>
      </div>
      {isCreateOpen && (
        <CreateChantierDialog onClose={() => setIsCreateOpen(false)} />
      )}
    </div>
  );
}
