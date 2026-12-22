"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  useChantiers,
  useTachesChantier,
} from "@/features/chantier/hooks/useChantiers";
import { AddTacheForm } from "@/features/chantier/components/AddTacheForm";
import { TacheRow } from "@/features/chantier/components/TacheRow";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAuthStore } from "@/stores/auth.store";
import { canManageBusiness } from "@/lib/permissions";

type TachesManagementPageProps = {
  chantierId: string;
};

export function TachesManagementPage({
  chantierId,
}: TachesManagementPageProps) {
  const { data: taches, isLoading, isError } = useTachesChantier(chantierId);
  const { data: chantiers } = useChantiers();
  const { user } = useAuthStore();
  const canManage = canManageBusiness(user?.role);
  const canAdd = canManage || user?.role === "CONDUCTEUR";
  const chantier = chantiers?.find((item) => item.id === chantierId);
  const chantierName = chantier?.name ?? chantierId;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8">
          <PageHeader
            eyebrow="Organisation du chantier"
            title="Tâches du chantier"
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

        {chantier && !chantier.montantsTachesCoherents && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-800"
          >
            <p className="font-semibold">
              Les montants des tâches ne correspondent pas au prix de vente du
              chantier.
            </p>
            <p className="mt-1">
              Les rubriques Situations et Dépenses resteront bloquées jusqu’à
              correction.
            </p>
          </div>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
          <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#DEDED6] pb-3">
              <div>
                <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                  Liste des tâches
                </h2>
                <p className="mt-1 text-xs text-[#74766E]">
                  Détail des postes du chantier
                </p>
              </div>
              {taches && (
                <span className="font-mono text-[10px] tracking-[0.05em] text-[#74766E]">
                  {taches.length} poste{taches.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="space-y-3">
              {isLoading && <TaskListSkeleton />}
              {isError && (
                <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
                  Erreur lors du chargement des tâches.
                </p>
              )}
              {!isLoading && !isError && taches?.length === 0 && (
                <p className="rounded-lg border border-dashed border-[#DEDED6] bg-[#F6F5F1] p-8 text-center text-sm text-[#74766E]">
                  Aucune tâche pour ce chantier. Ajoutez la première ci-dessous.
                </p>
              )}
              {taches?.map((tache) => (
                <TacheRow
                  key={tache.id}
                  tache={tache}
                  chantierId={chantierId}
                />
              ))}
            </div>
            {taches && taches.length > 0 && (
              <div className="mt-4">
                <TaskSummary
                  count={taches.length}
                  total={chantier?.totalTachesHT ?? 0}
                  prixVente={chantier?.prixVenteHT ?? 0}
                />
              </div>
            )}
          </section>

          {canAdd && (
            <aside className="space-y-3 lg:sticky lg:top-5">
              <Link
                href={`/dashboard/chantiers/${chantierId}/taches/ocr`}
                className="block focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
              >
                <Button variant="outline" className="min-h-11 w-full rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3] hover:text-[#252823]">
                  Importer des tâches depuis un devis
                </Button>
              </Link>
              <AddTacheForm chantierId={chantierId} />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

function TaskListSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3].map((index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
        />
      ))}
    </div>
  );
}

function TaskSummary({
  count,
  total,
  prixVente,
}: {
  count: number;
  total: number;
  prixVente: number;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DEDED6] bg-[#ECEBE5] px-4 py-3 text-sm">
      <span className="font-medium text-[#74766E]">
        {count} tâche{count > 1 ? "s" : ""}
      </span>
      <span className="font-semibold tabular-nums text-[#252823]">
        Total HT :{" "}
        {total.toLocaleString("fr-FR", {
          style: "currency",
          currency: "EUR",
        })}
        <span className="ml-2 font-normal text-[#74766E]">
          / Prix de vente HT :{" "}
          {prixVente.toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR",
          })}
        </span>
      </span>
    </div>
  );
}

function formatEur(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
