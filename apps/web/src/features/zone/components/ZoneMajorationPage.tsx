"use client";

import { useState } from "react";
import { Check, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  useZoneMajorations,
  useUpdateZoneMajoration,
} from "@/features/zone/hooks/useZoneMajorations";

export function ZoneMajorationPage() {
  const { data: zones, isLoading, isError } = useZoneMajorations();
  const updateMutation = useUpdateZoneMajoration();
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const getDraft = (zoneCategorie: number, tauxMajoration: number) =>
    drafts[zoneCategorie] ?? String(tauxMajoration * 100);

  const save = (zoneCategorie: number, tauxMajoration: number) => {
    const percentage = Number(getDraft(zoneCategorie, tauxMajoration));
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 1000)
      return;
    updateMutation.mutate({
      zoneCategorie,
      tauxMajoration: percentage / 100,
    });
  };

  return (
    <main className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <PageHeader
            eyebrow="Paramétrage paie"
            title="Majorations par zone"
            description="Chaque modification crée une nouvelle version et ne change pas les périodes déjà calculées."
          />
        </div>

        {isLoading && <p className="text-sm text-[#74766E]">Chargement…</p>}
        {isError && (
          <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Impossible de charger les majorations de zone.
          </p>
        )}
        <div className="space-y-3">
          {zones?.map((zone) => (
            <section
              key={zone.zoneCategorie}
              className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-[#252823]">
                    Zone {zone.zoneCategorie}
                  </h2>
                  <p className="mt-1 text-xs text-[#74766E]">
                    Taux actif :{" "}
                    <span className="font-mono text-[#41443D]">
                      {(zone.tauxMajoration * 100).toLocaleString("fr-FR")} %
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    className="h-11 w-28 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-right tabular-nums focus-visible:ring-[#D86E3B]"
                    type="number"
                    min="0"
                    max="1000"
                    step="0.01"
                    value={getDraft(zone.zoneCategorie, zone.tauxMajoration)}
                    onChange={(event) =>
                      setDrafts((current) => ({
                        ...current,
                        [zone.zoneCategorie]: event.target.value,
                      }))
                    }
                    aria-label={`Pourcentage de majoration zone ${zone.zoneCategorie}`}
                  />
                  <span className="text-sm text-[#74766E]">%</span>
                  <Button
                    size="sm"
                    className="h-11 rounded-[4px] bg-[#D86E3B] px-4 font-semibold text-[#FFFEFA] hover:bg-[#252823] focus-visible:ring-2 focus-visible:ring-[#D86E3B] focus-visible:ring-offset-2"
                    onClick={() =>
                      save(zone.zoneCategorie, zone.tauxMajoration)
                    }
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isSuccess ? (
                      <Check className="size-4" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    Enregistrer
                  </Button>
                </div>
              </div>
              {zone.historique.length > 0 && (
                <p className="mt-3 border-t border-[#DEDED6] pt-3 font-mono text-[11px] text-[#74766E]">
                  Dernière version :{" "}
                  {new Date(zone.historique[0].dateEffet).toLocaleDateString(
                    "fr-FR",
                  )}
                </p>
              )}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
