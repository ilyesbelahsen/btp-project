"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  useChantier,
  useChantiers,
} from "@/features/chantier/hooks/useChantiers";
import { SituationsSection } from "@/features/facturation/components/SituationsSection";

export function SituationsPage({ chantierId }: { chantierId: string }) {
  const { data: chantiers } = useChantiers();
  const {
    data: chantier,
    isLoading: isChantierLoading,
    isError: isChantierError,
  } = useChantier(chantierId);
  const chantierName =
    chantier?.name ??
    chantiers?.find((item) => item.id === chantierId)?.name ??
    chantierId;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex items-center gap-3 border-b border-stone-200 pb-5">
          <Link href="/dashboard/chantiers">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-stone-500 hover:bg-orange-50 hover:text-orange-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">
              Suivi contractuel
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-950">
              Situations de travaux
            </h1>
            <p className="text-sm text-stone-500">{chantierName}</p>
          </div>
        </div>
        {isChantierLoading && (
          <p className="rounded-lg border border-stone-200 bg-white p-4 text-sm text-stone-500">
            Chargement du chantier…
          </p>
        )}
        {isChantierError && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Impossible de vérifier la cohérence des montants du chantier.
          </p>
        )}
        {chantier && !chantier.montantsTachesCoherents && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            Les situations sont bloquées : le total des tâches (
            {formatEur(chantier.totalTachesHT)}) ne correspond pas au prix de
            vente ({formatEur(chantier.prixVenteHT)}). Corrigez les montants des
            tâches pour rétablir l’accès.
          </div>
        )}
        {chantier?.montantsTachesCoherents && (
          <SituationsSection chantierId={chantierId} />
        )}
      </div>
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
