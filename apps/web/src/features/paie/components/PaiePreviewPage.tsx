"use client";

import { Fragment } from "react";
import { useState } from "react";
import { Users } from "lucide-react";
import { Select } from "@/components/ui/select";
import { usePaieExport, usePaiePreview } from "@/features/paie/hooks/usePaie";
import { exportCsv, exportExcel } from "@/features/paie/utils/export";
import type { PeriodePaie } from "@/features/paie/types";
import { PaieExportActions } from "@/features/paie/components/PaieExportActions";
import { PaiePeriodSelector } from "@/features/paie/components/PaiePeriodSelector";
import {
  buildPeriode,
  type PresetPeriode,
} from "@/features/paie/components/paie-period";
import { PaieRow } from "@/features/paie/components/PaieRow";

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
  const runExport = (kind: "csv" | "excel") =>
    exportMutation.mutate(undefined, {
      onSuccess: (exportRows) =>
        kind === "csv"
          ? exportCsv(exportRows, periode)
          : exportExcel(exportRows, periode),
    });

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
              Préparation comptable
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
              Prévisualisation paie
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
              Heures validées, majorations par zone et indemnités par ouvrier
            </p>
          </div>
        </header>
        <section
          className="grid max-w-5xl gap-3 md:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)]"
          aria-label="Période et filtres de paie"
        >
          <div className="min-w-0">
            <PaiePeriodSelector
              preset={preset}
              periode={periode}
              onPresetChange={setPreset}
              onCustomChange={setCustomPeriode}
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="paie-worker-filter" className="sr-only">
              Filtrer par ouvrier
            </label>
            <Select
              id="paie-worker-filter"
              className="h-10 border-stone-200 bg-white text-sm text-stone-800 shadow-sm"
              value={userFilter}
              onChange={(event) => setUserFilter(event.target.value)}
            >
              <option value="all">Tous les ouvriers</option>
              {list.map((row) => (
                <option key={row.userId} value={row.userId}>
                  {row.lastName.toUpperCase()} {row.firstName}
                </option>
              ))}
            </Select>
          </div>
          <div className="min-w-0">
            <label htmlFor="paie-chantier-filter" className="sr-only">
              Filtrer par chantier
            </label>
            <Select
              id="paie-chantier-filter"
              className="h-10 border-stone-200 bg-white text-sm text-stone-800 shadow-sm"
              value={chantierFilter}
              onChange={(event) => setChantierFilter(event.target.value)}
            >
              <option value="all">Tous les chantiers</option>
              {chantiers.map((chantier) => (
                <option key={chantier} value={chantier}>
                  {chantier}
                </option>
              ))}
            </Select>
          </div>
          <p className="text-xs text-stone-500 md:col-span-3">
            {formatDateFr(periode.dateFrom)} → {formatDateFr(periode.dateTo)}
          </p>
        </section>
        {isLoading && (
          <p className="rounded-lg border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Chargement…
          </p>
        )}
        {isError && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            Impossible de charger les données de paie.
          </p>
        )}
        {!isLoading && !isError && filteredList.length === 0 && (
          <div className="rounded-lg border border-dashed border-stone-300 bg-white px-4 py-10 text-center">
            <Users className="mx-auto h-8 w-8 text-orange-300" />
            <p className="mt-2 text-sm text-stone-500">
              Aucun pointage validé sur cette période.
            </p>
          </div>
        )}
        {!isLoading && !isError && filteredList.length > 0 && (
          <>
            <section
              aria-label="Détail de la paie par ouvrier"
              className="overflow-x-auto rounded-lg border border-stone-200 bg-white shadow-sm"
            >
              <table className="w-full min-w-max text-sm">
                <thead className="bg-stone-100 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  <tr>
                    <th rowSpan={2} className="px-4 py-3 text-left">
                      Ouvrier
                    </th>
                    <th rowSpan={2} className="px-4 py-3 text-right">
                      Heures validées
                    </th>
                    {zones.map((zone) => (
                      <th
                        key={zone}
                        rowSpan={2}
                        className="px-4 py-3 text-right"
                      >
                        Zone {zone}
                        <span className="mt-1 block font-normal normal-case text-stone-500">
                          Heures majorées
                        </span>
                      </th>
                    ))}
                    {indemnites.map((indemnite) => (
                      <Fragment key={indemnite.id}>
                        <th
                          colSpan={2}
                          className="min-w-52 border-l border-stone-200 px-4 py-3 text-center"
                        >
                          {indemnite.libelle}
                        </th>
                      </Fragment>
                    ))}
                  </tr>
                  {indemnites.length > 0 && (
                    <tr className="border-t border-stone-200 bg-stone-50 text-[11px]">
                      {indemnites.map((indemnite) => (
                        <Fragment key={indemnite.id}>
                          <th className="border-l border-stone-200 px-3 py-2 text-right font-medium">
                            Quantité
                          </th>
                          <th className="px-3 py-2 text-right font-medium">
                            Prix unitaire
                          </th>
                        </Fragment>
                      ))}
                    </tr>
                  )}
                </thead>
                <tbody>
                  {filteredList.map((row) => (
                    <PaieRow
                      key={row.userId}
                      row={row}
                      zones={zones}
                      indemnites={indemnites}
                    />
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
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

function formatDateFr(date: string) {
  if (!date) return "—";
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}
