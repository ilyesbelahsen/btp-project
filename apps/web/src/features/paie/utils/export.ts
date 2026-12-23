import type { PaiePreviewRow, PeriodePaie } from "@/features/paie/types";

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

function triggerDownload(
  content: string,
  filename: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

// CA1 + CA3 : CSV UTF-8 BOM, séparateur point-virgule (standard FR)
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

  const lines = exportRows.map((r) =>
    [
      r.lastName,
      r.firstName,
      r.totalHeuresTravaillees.toFixed(2).replace(".", ","),
      r.heuresMajorees.toFixed(2).replace(".", ","),
      r.nombreIndemnites,
      r.chantiers,
    ].join(";"),
  );

  // BOM UTF-8 pour compatibilité Excel
  const csv = "\uFEFF" + [headers, ...lines].join("\r\n");
  const filename = `paie_${periode.dateFrom}_${periode.dateTo}.csv`;
  triggerDownload(csv, filename, "text/csv;charset=utf-8");
}

// CA2 : Excel via SpreadsheetML (XML Office 2003 — aucune dépendance requise)
export function exportExcel(
  rows: PaiePreviewRow[],
  periode: PeriodePaie,
): void {
  const zones = [
    ...new Set(
      rows.flatMap((row) => row.details.map((detail) => detail.zoneCategorie)),
    ),
  ].sort((left, right) => left - right);
  const indemnites = [
    ...new Map(
      rows
        .flatMap((row) => row.indemnites)
        .map((indemnite) => [indemnite.id, indemnite]),
    ).values(),
  ].sort((left, right) => left.libelle.localeCompare(right.libelle, "fr"));
  const columnCount = 2 + zones.length + indemnites.length * 2;

  const titleRow = `<Row><Cell ss:StyleID="title" ss:MergeAcross="${columnCount - 1}"><Data ss:Type="String">Prévisualisation de paie — ${escapeXml(periode.dateFrom)} au ${escapeXml(periode.dateTo)}</Data></Cell></Row>`;
  const groupedHeader = [
    headerCell("Ouvrier", { mergeDown: true }),
    headerCell("Heures validées totales", { mergeDown: true }),
    ...zones.map((zone) =>
      headerCell(`Zone ${zone} — heures pointées`, { mergeDown: true }),
    ),
    ...indemnites.map((indemnite) =>
      headerCell(indemnite.libelle, { mergeAcross: 1 }),
    ),
  ].join("");
  const subHeader = [
    ...indemnites.flatMap(() => [
      headerCell("Quantité"),
      headerCell("Prix unitaire"),
    ]),
  ].join("");
  const headerRows = [
    `<Row ss:StyleID="header">${groupedHeader}</Row>`,
    `<Row ss:StyleID="subheader">${subHeader}</Row>`,
  ].join("");

  const dataRows = rows
    .map((row) => {
      const zoneCells = zones.map((zone) => {
        const minutes = row.details
          .filter((detail) => detail.zoneCategorie === zone)
          .reduce(
            (total, detail) => total + Math.round(detail.heuresValidees * 60),
            0,
          );
        return numberCell(minutes / 1440, "hours");
      });
      const indemniteCells = indemnites.flatMap((column) => {
        const assigned = row.indemnites.filter(
          (indemnite) => indemnite.id === column.id,
        );
        if (assigned.length === 0) return [emptyCell(), emptyCell()];

        const quantity = assigned.reduce(
          (total, indemnite) => total + indemnite.quantite,
          0,
        );
        const prices = [
          ...new Set(assigned.map((indemnite) => indemnite.montant)),
        ];
        const rules = [
          ...new Set(
            assigned
              .map((indemnite) => indemnite.regle)
              .filter((rule): rule is string => Boolean(rule)),
          ),
        ];
        const priceCell =
          prices.length === 1 && prices[0] !== null
            ? numberCell(prices[0], "currency")
            : textCell(
                rules.length === 1 ? `Selon règle : ${rules[0]}` : "Variable",
              );

        return [numberCell(quantity, "quantity"), priceCell];
      });
      const cells = [
        textCell(`${row.lastName.toLocaleUpperCase("fr")} ${row.firstName}`),
        numberCell(Math.round(row.totalHeuresTravaillees * 60) / 1440, "hours"),
        ...zoneCells,
        ...indemniteCells,
      ].join("");

      return `<Row>${cells}</Row>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="title">
      <Font ss:Bold="1" ss:Size="14" ss:Color="#1C1917"/>
      <Interior ss:Color="#F5F5F4" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="header">
      <Font ss:Bold="1"/>
      <Interior ss:Color="#E7E5E4" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
    </Style>
    <Style ss:ID="subheader">
      <Font ss:Bold="1" ss:Color="#57534E"/>
      <Interior ss:Color="#F5F5F4" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="hours">
      <NumberFormat ss:Format="[h]:mm"/>
    </Style>
    <Style ss:ID="quantity">
      <NumberFormat ss:Format="0.##"/>
    </Style>
    <Style ss:ID="currency">
      <NumberFormat ss:Format="0.00 &quot;€&quot;"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Paie">
    <Table ss:ExpandedColumnCount="${columnCount}" ss:ExpandedRowCount="${rows.length + 3}">
      ${titleRow}
      ${headerRows}
      ${dataRows}
    </Table>
  </Worksheet>
</Workbook>`;

  const filename = `paie_${periode.dateFrom}_${periode.dateTo}.xls`;
  triggerDownload(xml, filename, "application/vnd.ms-excel;charset=utf-8");
}

function headerCell(
  label: string,
  merge: { mergeAcross?: number; mergeDown?: boolean } = {},
): string {
  const mergeAttributes = [
    merge.mergeAcross !== undefined
      ? `ss:MergeAcross="${merge.mergeAcross}"`
      : "",
    merge.mergeDown ? 'ss:MergeDown="1"' : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<Cell${mergeAttributes ? ` ${mergeAttributes}` : ""}><Data ss:Type="String">${escapeXml(label)}</Data></Cell>`;
}

function textCell(value: string): string {
  return `<Cell><Data ss:Type="String">${escapeXml(value)}</Data></Cell>`;
}

function numberCell(value: number, style: string): string {
  return `<Cell ss:StyleID="${style}"><Data ss:Type="Number">${value}</Data></Cell>`;
}

function emptyCell(): string {
  return "<Cell/>";
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
