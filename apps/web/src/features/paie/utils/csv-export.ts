import type { PaiePreviewRow, PeriodePaie } from "@/features/paie/types";
import { triggerDownload } from "@/features/paie/utils/browser-download";

type ExportRow = {
  lastName: string;
  firstName: string;
  totalHeuresTravaillees: number;
  heuresMajorees: number;
  nombreIndemnites: number;
  chantiers: string;
};

function buildExportRows(rows: PaiePreviewRow[]): ExportRow[] {
  return rows.map((row) => ({
    lastName: row.lastName.toUpperCase(),
    firstName: row.firstName,
    totalHeuresTravaillees: row.totalHeuresTravaillees,
    heuresMajorees: row.heuresMajoreesRetenues,
    nombreIndemnites: row.nombreIndemnitesRetenues,
    chantiers: row.chantiers.join(" | "),
  }));
}

export function exportCsv(rows: PaiePreviewRow[], periode: PeriodePaie): void {
  const exportRows = buildExportRows(rows);
  const headers = [
    "Nom",
    "Prénom",
    "Heures validées totales",
    "Heures majorées",
    "Indemnités",
    "Chantiers",
  ].join(";");
  const lines = exportRows.map((row) =>
    [
      row.lastName,
      row.firstName,
      row.totalHeuresTravaillees.toFixed(2).replace(".", ","),
      row.heuresMajorees.toFixed(2).replace(".", ","),
      row.nombreIndemnites,
      row.chantiers,
    ].join(";"),
  );
  const csv = "\uFEFF" + [headers, ...lines].join("\r\n");
  const filename = `paie_${periode.dateFrom}_${periode.dateTo}.csv`;
  triggerDownload(csv, filename, "text/csv;charset=utf-8");
}
