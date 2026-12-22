"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAuthStore } from "@/stores/auth.store";
import { canManageBusiness, hasRole } from "@/lib/permissions";
import {
  useChantier,
  useChantiers,
} from "@/features/chantier/hooks/useChantiers";
import { useDepensesChantier } from "@/features/depense/hooks/useDepenses";
import { CreateDepenseForm } from "@/features/depense/components/CreateDepenseForm";
import { DepenseRow } from "@/features/depense/components/DepenseRow";
import { formatEur } from "@/features/depense/components/formatters";

export function DepensesPage({ chantierId }: { chantierId: string }) {
  const { user } = useAuthStore();
  const canManage = canManageBusiness(user?.role);
  const canCreate = canManage || user?.role === "CONDUCTEUR";
  const canEditPayment = hasRole(user?.role, [
    "ADMIN",
    "PATRON",
    "COMPTABLE",
  ]);
  const {
    data: chantier,
    isLoading: isChantierLoading,
    isError: isChantierError,
  } = useChantier(chantierId);
  const {
    data: depenses,
    isLoading,
    isError,
  } = useDepensesChantier(
    chantierId,
    chantier?.montantsTachesCoherents === true,
  );
  const { data: chantiers } = useChantiers();
  const chantierName =
    chantier?.name ??
    chantiers?.find((item) => item.id === chantierId)?.name ??
    chantierId;
  const total =
    depenses?.reduce((sum, depense) => sum + depense.montant, 0) ?? 0;

  useEffect(() => {
    if (!depenses) return;
    const targetId = window.location.hash.slice(1);
    if (targetId.startsWith("depense-")) {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [depenses]);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8">
          <PageHeader
            eyebrow="Suivi des achats"
            title="Dépenses"
            description={chantierName}
            leading={
              <Link href="/dashboard/chantiers">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                  aria-label="Retour aux chantiers"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
        </div>
        {isChantierLoading && (
          <p className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 text-sm text-[#74766E]">
            Chargement du chantier…
          </p>
        )}
        {isChantierError && (
          <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
            Impossible de vérifier la cohérence des montants du chantier.
          </p>
        )}
        {chantier && !chantier.montantsTachesCoherents && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-800"
          >
            Les dépenses sont bloquées : le total des tâches (
            {formatEur(chantier.totalTachesHT)}) ne correspond pas au prix de
            vente ({formatEur(chantier.prixVenteHT)}). Corrigez les montants des
            tâches pour rétablir l’accès.
          </div>
        )}
        {chantier?.montantsTachesCoherents && (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
          <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#DEDED6] pb-3">
              <div>
                <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                  Dépenses enregistrées
                </h2>
                <p className="mt-1 text-xs text-[#74766E]">
                  Achats et règlements du chantier
                </p>
              </div>
              {depenses && (
                <span className="font-mono text-[10px] tracking-[0.05em] text-[#74766E]">
                  {depenses.length} dépense{depenses.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="space-y-3">
              {isLoading &&
                [...Array(3)].map((_, index) => (
                  <div
                    key={index}
                    className="h-16 animate-pulse rounded-lg border border-[#DEDED6] bg-[#F6F5F1]"
                  />
                ))}
              {isError && (
                <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
                  Erreur lors du chargement des dépenses.
                </p>
              )}
              {!isLoading && !isError && depenses?.length === 0 && (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-[#DEDED6] bg-[#F6F5F1] p-10 text-center">
                  <div className="rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
                    <Receipt className="h-7 w-7" />
                  </div>
                  <p className="text-sm text-[#74766E]">
                    Aucune dépense enregistrée pour ce chantier.
                  </p>
                </div>
              )}
              {depenses?.map((depense) => (
                <DepenseRow
                  key={depense.id}
                  depense={depense}
                  chantierId={chantierId}
                  canEditPayment={canEditPayment}
                />
              ))}
            </div>
            {depenses && depenses.length > 0 && (
              <div className="mt-4 flex items-center justify-between rounded-lg border border-[#DEDED6] bg-[#ECEBE5] px-4 py-3 text-sm">
                <span className="font-medium text-[#74766E]">Total cumulé</span>
                <span className="font-semibold tabular-nums text-[#252823]">
                  Total HT : {formatEur(total)}
                </span>
              </div>
            )}
          </section>
          {canCreate && (
            <aside className="lg:sticky lg:top-5">
              <CreateDepenseForm chantierId={chantierId} />
            </aside>
          )}
          </div>
        )}
      </div>
    </div>
  );
}
