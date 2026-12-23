"use client";

import { Fragment } from "react";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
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
  const hasExpandedIndemnites = indemnites.some(
    ({ id }) => expandedIndemnites.includes(id),
  );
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
              className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm text-[#41443D] shadow-none focus-visible:ring-[#D86E3B]"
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
              className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm text-[#41443D] shadow-none focus-visible:ring-[#D86E3B]"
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
          <p className="font-mono text-[11px] text-[#74766E] md:col-span-3">
            {formatDateFr(periode.dateFrom)} → {formatDateFr(periode.dateTo)}
          </p>
        </section>
        {isLoading && (
          <p className="rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-8 text-center text-sm text-[#74766E]">
            Chargement…
          </p>
        )}
        {isError && (
          <p className="rounded-md border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            Impossible de charger les données de paie.
          </p>
        )}
        {!isLoading && !isError && filteredList.length === 0 && (
          <div className="rounded-md border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-10 text-center">
            <Users className="mx-auto h-8 w-8 text-[#D86E3B]" />
            <p className="mt-2 text-sm text-[#74766E]">
              Aucun pointage validé sur cette période.
            </p>
          </div>
        )}
        {!isLoading && !isError && filteredList.length > 0 && (
          <>
            <section
              aria-label="Détail de la paie par ouvrier"
              className="overflow-x-auto rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
            >
              <table className="w-full min-w-max text-sm">
                <thead className="bg-[#ECEBE5] text-xs font-semibold uppercase tracking-[0.08em] text-[#41443D]">
                  <tr>
                    <th
                      rowSpan={hasExpandedIndemnites ? 2 : 1}
                      className="px-4 py-3 text-left"
                    >
                      Ouvrier
                    </th>
                    <th
                      rowSpan={hasExpandedIndemnites ? 2 : 1}
                      className="min-w-40 whitespace-nowrap px-4 py-3 text-right"
                    >
                      Heures validées totales
                    </th>
                    {zones.map((zone) => {
                      const isCollapsed = collapsedZones.includes(zone);
                      return (
                        <th
                          key={zone}
                          rowSpan={hasExpandedIndemnites ? 2 : 1}
                          className={
                            isCollapsed
                              ? "w-[76px] min-w-[76px] border-l border-[#DEDED6] px-1.5 py-2 text-center"
                              : "min-w-36 border-l border-[#DEDED6] px-4 py-3 text-right"
                          }
                        >
                          <button
                            type="button"
                            aria-expanded={!isCollapsed}
                            aria-label={`${isCollapsed ? "Développer" : "Réduire"} la colonne Zone ${zone}`}
                            title={`${isCollapsed ? "Développer" : "Réduire"} la colonne Zone ${zone}`}
                            className="inline-flex min-h-8 items-center gap-1 rounded-[4px] px-1.5 text-inherit transition-colors hover:bg-[#F6F5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
                            onClick={() =>
                              setCollapsedZones((current) =>
                                isCollapsed
                                  ? current.filter((value) => value !== zone)
                                  : [...current, zone],
                              )
                            }
                          >
                            {isCollapsed ? (
                              <>
                                <span className="font-mono text-[10px]">
                                  Z{zone}
                                </span>
                                <ChevronRight
                                  aria-hidden="true"
                                  className="size-3"
                                />
                              </>
                            ) : (
                              <>
                                <span>Zone {zone}</span>
                                <ChevronLeft
                                  aria-hidden="true"
                                  className="size-3"
                                />
                              </>
                            )}
                          </button>
                          {!isCollapsed && (
                            <span className="mt-1 block font-normal normal-case tracking-normal text-[#74766E]">
                              Heures pointées
                            </span>
                          )}
                        </th>
                      );
                    })}
                    {indemnites.map((indemnite, index) => {
                      const isCollapsed = !expandedIndemnites.includes(
                        indemnite.id,
                      );
                      return (
                        <th
                          key={indemnite.id}
                          colSpan={isCollapsed ? 1 : 2}
                          rowSpan={
                            isCollapsed && hasExpandedIndemnites ? 2 : 1
                          }
                          title={indemnite.libelle}
                          className={
                            isCollapsed
                              ? "w-[76px] min-w-[76px] border-l border-[#DEDED6] px-1.5 py-2 text-center"
                              : "min-w-52 border-l border-[#DEDED6] px-4 py-3 text-center"
                          }
                        >
                          <button
                            type="button"
                            aria-expanded={!isCollapsed}
                            aria-label={`${isCollapsed ? "Développer" : "Réduire"} la colonne ${indemnite.libelle}`}
                            title={`${isCollapsed ? "Développer" : "Réduire"} ${indemnite.libelle}`}
                            className="inline-flex min-h-8 max-w-full items-center justify-center gap-1 rounded-[4px] px-1.5 text-inherit transition-colors hover:bg-[#F6F5F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
                            onClick={() =>
                              setExpandedIndemnites((current) =>
                                isCollapsed
                                  ? [...current, indemnite.id]
                                  : current.filter(
                                      (value) => value !== indemnite.id,
                                    ),
                              )
                            }
                          >
                            {isCollapsed ? (
                              <>
                                <span className="font-mono text-[10px]">
                                  I{index + 1}
                                </span>
                                <ChevronRight
                                  aria-hidden="true"
                                  className="size-3"
                                />
                              </>
                            ) : (
                              <>
                                <span className="truncate">
                                  {indemnite.libelle}
                                </span>
                                <ChevronLeft
                                  aria-hidden="true"
                                  className="size-3 shrink-0"
                                />
                              </>
                            )}
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                  {hasExpandedIndemnites && (
                    <tr className="border-t border-[#DEDED6] bg-[#F6F5F1] text-[11px]">
                      {indemnites
                        .filter(
                          ({ id }) => expandedIndemnites.includes(id),
                        )
                        .map((indemnite) => (
                          <Fragment key={indemnite.id}>
                            <th className="border-l border-[#DEDED6] px-3 py-2 text-right font-medium text-[#74766E]">
                              Quantité
                            </th>
                            <th className="px-3 py-2 text-right font-medium text-[#74766E]">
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
                      collapsedZones={collapsedZones}
                      indemnites={indemnites}
                      collapsedIndemnites={collapsedIndemnites}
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
