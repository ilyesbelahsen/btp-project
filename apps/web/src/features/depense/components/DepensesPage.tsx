"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
import { DepensesList } from "@/features/depense/components/DepensesList";
import { formatEur } from "@/features/depense/components/formatters";
import { useNotesFrais } from "@/features/note-frais/hooks/useNotesFrais";

export function DepensesPage({
  chantierId,
  returnToReporting,
}: {
  chantierId: string;
  returnToReporting?: string | null;
}) {
  const { user } = useAuthStore();
  const canManage = canManageBusiness(user?.role);
  const canCreate = canManage || user?.role === "CONDUCTEUR";
  const canEditPayment = hasRole(user?.role, ["ADMIN", "PATRON", "COMPTABLE"]);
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
  const {
    data: notesFrais,
    isLoading: isNotesLoading,
    isError: isNotesError,
  } = useNotesFrais(chantierId);
  const { data: chantiers } = useChantiers();
  const chantierName =
    chantier?.name ??
    chantiers?.find((item) => item.id === chantierId)?.name ??
    chantierId;
  useEffect(() => {
    if (!depenses) return;
    const targetId = window.location.hash.slice(1);
    if (targetId.startsWith("depense-") || targetId.startsWith("note-frais-")) {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [depenses, notesFrais]);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8">
          <PageHeader
            eyebrow="Suivi des achats"
            title="Dépenses"
            description={chantierName}
            leading={
              <Link href={returnToReporting ?? "/dashboard/chantiers"}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                  aria-label={
                    returnToReporting
                      ? "Retour au reporting"
                      : "Retour aux chantiers"
                  }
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
            <DepensesList
              chantierId={chantierId}
              depenses={depenses}
              notesFrais={notesFrais}
              isLoading={isLoading}
              isError={isError}
              isNotesLoading={isNotesLoading}
              isNotesError={isNotesError}
              canEditPayment={canEditPayment}
            />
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
