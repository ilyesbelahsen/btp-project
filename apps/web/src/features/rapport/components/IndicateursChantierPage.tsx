"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import { IndicateursBudgetSections } from "@/features/rapport/components/IndicateursBudgetSections";
import { IndicateursEconomicParameters } from "@/features/rapport/components/IndicateursEconomicParameters";
import { IndicateursProfitSection } from "@/features/rapport/components/IndicateursProfitSection";
import { IndicateursRevenueCosts } from "@/features/rapport/components/IndicateursRevenueCosts";
import { IndicateursSkeleton } from "@/features/rapport/components/IndicateursSkeleton";
import {
  useIndicateursChantier,
  useSuiviTachesChantier,
} from "@/features/rapport/hooks/useDashboardStats";

function formatDate(value: string | null) {
  if (!value) return "à ce jour";
  return new Intl.DateTimeFormat("fr-FR").format(new Date(value));
}

export function IndicateursChantierPage({
  chantierId,
}: {
  chantierId: string;
}) {
  const {
    data: indicateurs,
    isLoading,
    isError,
  } = useIndicateursChantier(chantierId);
  const { data: suivisTaches, isLoading: suivisTachesLoading } =
    useSuiviTachesChantier(chantierId);
  const { data: chantiers } = useChantiers();
  const chantierName =
    indicateurs?.chantierName ??
    chantiers?.find((chantier) => chantier.id === chantierId)?.name ??
    chantierId;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8">
          <PageHeader
            eyebrow="Pilotage financier"
            title="Bilan financier"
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
        {isLoading && <IndicateursSkeleton />}
        {isError && (
          <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
            Impossible de charger les indicateurs financiers.
          </p>
        )}
        {indicateurs && (
          <div className="grid gap-5 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.2fr)]">
            <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4 py-3 text-xs text-[#74766E] lg:col-span-2">
              Périmètre : {indicateurs.perimetre} · du{" "}
              {formatDate(indicateurs.periodeDebut)} au{" "}
              {formatDate(indicateurs.periodeFin)}
            </div>
            <IndicateursEconomicParameters indicateurs={indicateurs} />
            <IndicateursRevenueCosts indicateurs={indicateurs} />
            <IndicateursBudgetSections
              suiviMainOeuvre={indicateurs.suiviMainOeuvre}
              suiviMateriaux={indicateurs.suiviMateriaux}
              suivisTaches={suivisTaches ?? []}
              isLoading={suivisTachesLoading}
            />
            <IndicateursProfitSection indicateurs={indicateurs} />
          </div>
        )}
      </div>
    </div>
  );
}
