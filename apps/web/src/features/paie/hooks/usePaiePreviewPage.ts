"use client";

import { useState } from "react";
import { usePaieExport, usePaiePreview } from "@/features/paie/hooks/usePaie";
import { exportCsv, exportExcel } from "@/features/paie/utils/export";
import type { PeriodePaie } from "@/features/paie/types";
import {
  buildPeriode,
  type PresetPeriode,
} from "@/features/paie/components/paie-period";

export function usePaiePreviewPage() {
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
  ].sort((left, right) => left.localeCompare(right, "fr"));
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

  function toggleZone(zone: number): void {
    setCollapsedZones((current) =>
      current.includes(zone)
        ? current.filter((value) => value !== zone)
        : [...current, zone],
    );
  }

  function toggleIndemnite(id: string): void {
    setExpandedIndemnites((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  }

  function runExport(kind: "csv" | "excel"): void {
    exportMutation.mutate(undefined, {
      onSuccess: (exportRows) =>
        kind === "csv"
          ? exportCsv(exportRows, periode)
          : exportExcel(exportRows, periode),
    });
  }

  return {
    collapsedIndemnites,
    collapsedZones,
    chantiers,
    chantierFilter,
    customPeriode,
    filteredList,
    indemnites,
    isError,
    isLoading,
    isExportPending: exportMutation.isPending,
    list,
    periode,
    preset,
    runExport,
    setChantierFilter,
    setCustomPeriode,
    setPreset,
    setUserFilter,
    toggleIndemnite,
    toggleZone,
    userFilter,
    zones,
    expandedIndemnites,
  };
}
