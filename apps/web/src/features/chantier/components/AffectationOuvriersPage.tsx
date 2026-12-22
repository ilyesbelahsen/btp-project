"use client";

import { useState } from "react";
import { UserPlus, ArrowLeft, Users } from "lucide-react";
import Link from "next/link";
import {
  useOuvriersChantier,
  useChantiers,
} from "@/features/chantier/hooks/useChantiers";
import { useOuvriers } from "@/features/ouvriers/hooks/useOuvriers";
import type { Ouvrier } from "@/features/ouvriers/types";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { OuvrierAffecteRow } from "@/features/chantier/components/OuvrierAffecteRow";
import { OuvrierDisponibleRow } from "@/features/chantier/components/OuvrierDisponibleRow";

interface Props {
  chantierId: string;
}

export function AffectationOuvriersPage({ chantierId }: Props) {
  const { data: ouvriersAffectes, isLoading: loadingAffectes } =
    useOuvriersChantier(chantierId);
  const { data: tousLesOuvriers, isLoading: loadingTous } = useOuvriers();
  const { data: chantiers } = useChantiers();

  const chantierName =
    chantiers?.find((c) => c.id === chantierId)?.name ?? chantierId;

  const affectesIds = new Set(ouvriersAffectes?.map((o) => o.id) ?? []);
  const disponibles =
    tousLesOuvriers?.filter((o) => !affectesIds.has(o.id)) ?? [];

  const isLoading = loadingAffectes || loadingTous;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8">
          <PageHeader
            eyebrow="Organisation du chantier"
            title="Affectation des ouvriers"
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

        {isLoading && (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
              />
            ))}
          </div>
        )}

        {!isLoading && (
          <div className="grid gap-5 lg:grid-cols-2">
            {/* Ouvriers affectés */}
            <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between border-b border-[#DEDED6] pb-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#D86E3B]" />
                  <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                    Ouvriers affectés{" "}
                    <span className="font-normal text-[#74766E]">
                      ({ouvriersAffectes?.length ?? 0})
                    </span>
                  </h2>
                </div>
              </div>

              {ouvriersAffectes?.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#DEDED6] bg-[#F6F5F1] p-8 text-center text-sm text-[#74766E]">
                  Aucun ouvrier affecté à ce chantier.
                </p>
              ) : (
                <div className="space-y-2">
                  {ouvriersAffectes?.map((o) => (
                    <OuvrierAffecteRow
                      key={o.id}
                      ouvrier={o}
                      chantierId={chantierId}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Ouvriers disponibles */}
            {disponibles.length > 0 && (
              <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between border-b border-[#DEDED6] pb-3">
                  <div className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4 text-[#D86E3B]" />
                    <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                      Ouvriers disponibles ({disponibles.length})
                    </h2>
                  </div>
                </div>
                <div className="space-y-2">
                  {disponibles.map((o) => (
                    <OuvrierDisponibleRow
                      key={o.id}
                      ouvrier={o}
                      chantierId={chantierId}
                    />
                  ))}
                </div>
              </section>
            )}

            {tousLesOuvriers?.length === 0 && (
              <p className="rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] p-8 text-center text-sm text-[#74766E] lg:col-span-2">
                Aucun ouvrier enregistré dans l&apos;entreprise.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
