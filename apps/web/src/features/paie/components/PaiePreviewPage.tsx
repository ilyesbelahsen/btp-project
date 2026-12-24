"use client";

import { useState } from "react";
import { usePaieExport, usePaiePreview } from "@/features/paie/hooks/usePaie";
import { exportCsv, exportExcel } from "@/features/paie/utils/export";
import type { PeriodePaie } from "@/features/paie/types";
import { PaieExportActions } from "@/features/paie/components/PaieExportActions";
import { PaiePreviewFilters } from "@/features/paie/components/PaiePreviewFilters";
import { PaiePreviewResults } from "@/features/paie/components/PaiePreviewResults";
import { PaiePeriodSelector } from "@/features/paie/components/PaiePeriodSelector";
import {
  buildPeriode,
  formatDateFr,
  type PresetPeriode,
} from "@/features/paie/components/paie-period";
import { PageHeader } from "@/components/shared/PageHeader";

export function PaiePreviewPage() {
  const [preset, setPreset] = useState<PresetPeriode>("mois");
  const [userFilter, setUserFilter] = useState("all");
  const [chantierFilter, setChantierFilter] = useState("all");
  const [customPeriode, setCustomPeriode] = useState<PeriodePaie>({
    dateFrom: new Date().toISOString().split("T")[0],
    dateTo: new Date().toISOString().split("T")[0],
  });
  const periode = buildPeriode(preset, customPeriode);
  const { data: rows, isLoading, isError } = usePaiePreview(periode);
  const exportMutation = usePaieExport(periode);
  const list = rows ?? [];
  const chantiers = [
    ...new Set(
      list.flatMap((row) => row.details.map((detail) => detail.chantier)),
    ),
  ].sort();
  const filteredList = list
    .filter((row) => userFilter === "all" || row.userId === userFilter)
    .map((row) => {
      const details = row.details.filter(
        (detail) =>
          chantierFilter === "all" || detail.chantier === chantierFilter,
      );
      return {
        ...row,
        totalHeuresTravaillees: details.reduce(
          (sum, detail) => sum + detail.heuresValidees,
          0,
        ),
        heuresMajorees: details.reduce(
          (sum, detail) => sum + detail.heuresMajorees,
          0,
        ),
        details,
        chantiers: [...new Set(details.map((detail) => detail.chantier))],
      };
    })
    .filter((row) => row.details.length > 0);
  const zones = [
    ...new Set(
      filteredList.flatMap((row) =>
        row.details.map((detail) => detail.zoneCategorie),
      ),
    ),
  ].sort((left, right) => left - right);
  const indemnites = [
    ...new Map(
      filteredList
        .flatMap((row) => row.indemnites)
        .map((indemnite) => [indemnite.id, indemnite]),
    ).values(),
  ].sort((left, right) => left.libelle.localeCompare(right.libelle, "fr"));
  const [collapsedZones, setCollapsedZones] = useState<number[]>([]);
  const [expandedIndemnites, setExpandedIndemnites] = useState<string[]>([]);
  const collapsedIndemnites = indemnites
    .filter(({ id }) => !expandedIndemnites.includes(id))
    .map(({ id }) => id);
  const runExport = (kind: "csv" | "excel") =>
    exportMutation.mutate(undefined, {
      onSuccess: (exportRows) =>
        kind === "csv"
          ? exportCsv(exportRows, periode)
          : exportExcel(exportRows, periode),
    });

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Préparation comptable"
          title="Prévisualisation paie"
          description="Heures validées totales, heures pointées par zone et indemnités par ouvrier"
        />
        <section
          className="grid max-w-5xl gap-3 md:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)]"
          aria-label="Période de paie"
        >
          <div className="min-w-0">
            <PaiePeriodSelector
              preset={preset}
              periode={periode}
              onPresetChange={setPreset}
              onCustomChange={setCustomPeriode}
            />
          </div>
          <p className="font-mono text-[11px] text-[#74766E] md:col-span-3">
            {formatDateFr(periode.dateFrom)} → {formatDateFr(periode.dateTo)}
          </p>
        </section>
        <PaiePreviewFilters
          rows={list}
          chantiers={chantiers}
          userFilter={userFilter}
          chantierFilter={chantierFilter}
          onUserFilterChange={setUserFilter}
          onChantierFilterChange={setChantierFilter}
        />
        <PaiePreviewResults
          isLoading={isLoading}
          isError={isError}
          rows={filteredList}
          zones={zones}
          collapsedZones={collapsedZones}
          onToggleZone={(zone) =>
            setCollapsedZones((current) =>
              current.includes(zone)
                ? current.filter((value) => value !== zone)
                : [...current, zone],
            )
          }
          indemnites={indemnites}
          collapsedIndemnites={collapsedIndemnites}
          expandedIndemnites={expandedIndemnites}
          onToggleIndemnite={(id) =>
            setExpandedIndemnites((current) =>
              current.includes(id)
                ? current.filter((value) => value !== id)
                : [...current, id],
            )
          }
        />
        {filteredList.length > 0 && (
          <PaieExportActions
            rows={list}
            periode={periode}
            onCsv={() => runExport("csv")}
            onExcel={() => runExport("excel")}
            isPending={exportMutation.isPending}
          />
        )}
      </div>
    </div>
  );
}
