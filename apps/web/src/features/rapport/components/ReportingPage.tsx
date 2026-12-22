"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { ArrowUpRight, Download, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { useReporting } from "@/features/rapport/reporting.hooks";
import type {
  ReportingChantier,
  FactureNonEncaissee,
  ReportingGlobal,
} from "@/features/rapport/reporting.types";
import { cn } from "@/lib/utils";

type ReportingPreset = "semaine" | "mois" | "annee" | "personnalisee";

const reportingPresets: {
  value: ReportingPreset;
  label: string;
  description: string;
}[] = [
  {
    value: "semaine",
    label: "Cette semaine",
    description: "Depuis lundi",
  },
  {
    value: "mois",
    label: "Ce mois",
    description: "Depuis le 1er du mois",
  },
  {
    value: "annee",
    label: "Cette année",
    description: "Depuis le 1er janvier",
  },
  {
    value: "personnalisee",
    label: "Dates au choix",
    description: "Définir une période",
  },
];

function formatMoney(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatPdfText(value: string): string {
  return value.replace(/[\u00a0\u202f]/g, " ");
}

function formatDate(value: string): string {
  const parsedDate = new Date(
    value.includes("T") ? value : `${value}T12:00:00`,
  );
  if (Number.isNaN(parsedDate.getTime())) return "Date invalide";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function dateValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getPresetDates(preset: ReportingPreset) {
  const today = new Date();
  const end = new Date(today);
  const start = new Date(today);
  if (preset === "semaine") {
    const day = start.getDay() || 7;
    start.setDate(start.getDate() - day + 1);
  } else if (preset === "mois") {
    start.setDate(1);
  } else if (preset === "annee") {
    start.setMonth(0, 1);
  }
  return { dateFrom: dateValue(start), dateTo: dateValue(end) };
}

function statusLabel(status: string): string {
  return {
    EN_COURS: "En cours",
    TERMINE: "Terminé",
    EN_PAUSE: "En pause",
    ANNULE: "Annulé",
  }[status] ?? status;
}

function alertLabel(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "Dans les objectifs",
    attention: "À surveiller",
    critique: "Action requise",
  }[alert];
}

function alertClass(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "bg-emerald-50 text-emerald-800",
    attention: "bg-amber-50 text-amber-800",
    critique: "bg-red-50 text-red-800",
  }[alert];
}

function ReportPdfDocument({ report }: { report: ReportingGlobal }) {
  const chantierScope = report.chantierId
    ? (report.chantiers.find((chantier) => chantier.id === report.chantierId)
        ?.name ?? "Chantier sélectionné")
    : "Tous les chantiers";

  return (
    <Document
      title={`Rapport d’activité du ${formatDate(report.dateFrom)} au ${formatDate(report.dateTo)}`}
      subject="Reporting financier et activité des chantiers"
      author="BTP Manager"
    >
      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader
          report={report}
          scope={chantierScope}
          section="Synthèse financière"
        />
        <View style={pdfStyles.kpis}>
          <PdfKpi
            label="Entrées encaissées"
            value={formatMoney(report.totalEntrees)}
            tone="positive"
          />
          <PdfKpi
            label="Sorties"
            value={formatMoney(report.totalSorties)}
            tone="negative"
          />
          <PdfKpi
            label="Solde net"
            value={formatMoney(report.soldeNet)}
            tone={report.soldeNet >= 0 ? "positive" : "negative"}
          />
        </View>

        <PdfSection title="Répartition des entrées">
          <PdfTable
            columns={[
              { label: "Origine", width: "68%" },
              { label: "Montant", width: "32%", align: "right" },
            ]}
            rows={
              report.repartitionEntrees
                ? [
                    [
                      "Factures de situation encaissées",
                      formatMoney(report.repartitionEntrees.situations),
                    ],
                    [
                      "Retours de garantie",
                      formatMoney(report.repartitionEntrees.retoursGarantie),
                    ],
                    ["Total des entrées", formatMoney(report.totalEntrees)],
                  ]
                : [["Détail indisponible", formatMoney(report.totalEntrees)]]
            }
            emphasizedLastRow={Boolean(report.repartitionEntrees)}
          />
        </PdfSection>

        <PdfSection title="Répartition des sorties">
          <PdfTable
            columns={[
              { label: "Poste de dépense", width: "68%" },
              { label: "Montant", width: "32%", align: "right" },
            ]}
            rows={[
              ["Main-d’œuvre interne", formatMoney(report.coutMainOeuvre)],
              ["Sous-traitance", formatMoney(report.coutSousTraitance)],
              ["Matériaux", formatMoney(report.coutMateriaux)],
              ["Autres dépenses", formatMoney(report.coutAutres)],
              ["Total des dépenses", formatMoney(report.totalSorties)],
            ]}
            emphasizedLastRow
          />
          <Text style={pdfStyles.note}>
            Coût total comptabilisé des chantiers :{" "}
            {formatPdfText(formatMoney(report.coutTotal))}
          </Text>
        </PdfSection>

        <PdfSection title="Budget et rentabilité">
          <View style={pdfStyles.metricGrid}>
            <PdfMetric label="Budget total" value={formatMoney(report.budgetTotal)} />
            <PdfMetric label="Prix de vente HT" value={formatMoney(report.prixVenteHT)} />
            <PdfMetric label="Marge estimée" value={formatMoney(report.margeEstimee)} />
            <PdfMetric
              label="Taux de marge"
              value={
                report.tauxMarge === null
                  ? "Non calculable"
                  : `${report.tauxMarge.toFixed(1)} %`
              }
            />
          </View>
        </PdfSection>

        <PdfSection title="Évolution des flux de trésorerie">
          <PdfTable
            columns={[
              { label: "Date", width: "22%" },
              { label: "Entrées", width: "26%", align: "right" },
              { label: "Sorties", width: "26%", align: "right" },
              { label: "Solde cumulé", width: "26%", align: "right" },
            ]}
            rows={report.serie.map((point) => [
              formatDate(point.date),
              formatMoney(point.entrees),
              formatMoney(point.sorties),
              formatMoney(point.soldeCumule),
            ])}
            emptyMessage="Aucun mouvement sur cette période."
          />
        </PdfSection>
        <PdfFooter />
      </Page>

      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader
          report={report}
          scope={chantierScope}
          section="Détail des chantiers"
        />
        {report.chantiers.length ? (
          report.chantiers.map((chantier) => (
            <PdfChantierCard key={chantier.id} chantier={chantier} />
          ))
        ) : (
          <Text style={pdfStyles.empty}>
            Aucun chantier concerné par cette période.
          </Text>
        )}
        <PdfFooter />
      </Page>

      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader
          report={report}
          scope={chantierScope}
          section="Factures et dépenses à suivre"
        />
        <PdfSection title="Factures non encaissées">
          <PdfTable
            columns={[
              { label: "Facture / chantier", width: "31%" },
              { label: "Statut", width: "25%" },
              { label: "Émission", width: "14%" },
              { label: "Échéance", width: "14%" },
              { label: "Reste dû", width: "16%", align: "right" },
            ]}
            rows={report.facturesNonEncaissees.map((facture) => [
              [
                facture.numero ? `N° ${facture.numero}` : "Facture",
                facture.chantier,
              ].join(" · "),
              unpaidInvoiceStatusLabel(facture.statut),
              facture.dateEmission ? formatDate(facture.dateEmission) : "—",
              facture.dateEcheance ? formatDate(facture.dateEcheance) : "Non définie",
              formatMoney(facture.montantRestant),
            ])}
            emptyMessage="Aucune facture non encaissée."
          />
        </PdfSection>

        <PdfSection title="Dépenses restant à payer">
          <Text style={pdfStyles.subsection}>Sous-traitance par chantier</Text>
          <PdfTable
            columns={[
              { label: "Chantier / fournisseur", width: "34%" },
              { label: "Description", width: "28%" },
              { label: "Date", width: "18%" },
              { label: "Montant", width: "20%", align: "right" },
            ]}
            rows={report.depensesAPayer.sousTraitance.map((depense) => [
              [depense.chantier, depense.fournisseur].join(" · "),
              depense.description || "—",
              formatDate(depense.date),
              formatMoney(depense.montant),
            ])}
            emptyMessage="Aucune dépense de sous-traitance à payer."
          />

          <Text style={pdfStyles.subsection}>Matériaux par fournisseur</Text>
          <PdfTable
            columns={[
              { label: "Fournisseur", width: "55%" },
              { label: "Nombre de dépenses", width: "25%", align: "right" },
              { label: "Montant", width: "20%", align: "right" },
            ]}
            rows={report.depensesAPayer.materiaux.map((groupe) => [
              groupe.fournisseur,
              String(groupe.nombreDepenses),
              formatMoney(groupe.montant),
            ])}
            emptyMessage="Aucune dépense de matériaux à payer."
          />
        </PdfSection>
        <PdfFooter />
      </Page>
    </Document>
  );
}

function PdfHeader({
  report,
  scope,
  section,
}: {
  report: ReportingGlobal;
  scope: string;
  section: string;
}) {
  return (
    <View style={pdfStyles.header}>
      <View style={pdfStyles.brandMark}>
        <Text style={pdfStyles.brandText}>BTP</Text>
      </View>
      <View style={pdfStyles.headerContent}>
        <Text style={pdfStyles.eyebrow}>BTP MANAGER · REPORTING</Text>
        <Text style={pdfStyles.title}>{section}</Text>
        <Text style={pdfStyles.subtitle}>
          Du {formatDate(report.dateFrom)} au {formatDate(report.dateTo)}
        </Text>
        <Text style={pdfStyles.scope}>Périmètre : {scope}</Text>
      </View>
    </View>
  );
}

function PdfKpi({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "positive" | "negative";
}) {
  return (
    <View
      style={[
        pdfStyles.kpi,
        tone === "positive" ? pdfStyles.kpiPositive : pdfStyles.kpiNegative,
      ]}
    >
      <Text style={pdfStyles.kpiLabel}>{label}</Text>
      <Text style={pdfStyles.kpiValue}>{formatPdfText(value)}</Text>
    </View>
  );
}

function PdfMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={pdfStyles.metric}>
      <Text style={pdfStyles.metricLabel}>{label}</Text>
      <Text style={pdfStyles.metricValue}>{formatPdfText(value)}</Text>
    </View>
  );
}

function PdfSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={pdfStyles.sectionBlock}>
      <Text style={pdfStyles.sectionTitle} wrap={false}>
        {title}
      </Text>
      {children}
    </View>
  );
}

type PdfColumn = {
  label: string;
  width: string;
  align?: "left" | "right";
};

function PdfTable({
  columns,
  rows,
  emptyMessage = "Aucune donnée.",
  emphasizedLastRow = false,
}: {
  columns: PdfColumn[];
  rows: string[][];
  emptyMessage?: string;
  emphasizedLastRow?: boolean;
}) {
  return (
    <View style={pdfStyles.table}>
      <View style={pdfStyles.tableHeader} wrap={false}>
        {columns.map((column) => (
          <Text
            key={column.label}
            style={[
              pdfStyles.tableHeaderCell,
              { width: column.width, textAlign: column.align ?? "left" },
            ]}
          >
            {column.label}
          </Text>
        ))}
      </View>
      {rows.length ? (
        rows.map((row, rowIndex) => (
          <View
            key={`${rowIndex}-${row[0]}`}
            style={[
              pdfStyles.tableRow,
              ...(emphasizedLastRow && rowIndex === rows.length - 1
                ? [pdfStyles.tableTotalRow]
                : []),
            ]}
            wrap={false}
          >
            {columns.map((column, columnIndex) => (
              <Text
                key={`${column.label}-${columnIndex}`}
                style={[
                  pdfStyles.tableCell,
                  { width: column.width, textAlign: column.align ?? "left" },
                  ...(emphasizedLastRow && rowIndex === rows.length - 1
                    ? [pdfStyles.tableTotalCell]
                    : []),
                ]}
              >
                {formatPdfText(row[columnIndex] ?? "—")}
              </Text>
            ))}
          </View>
        ))
      ) : (
        <Text style={pdfStyles.empty}>{emptyMessage}</Text>
      )}
    </View>
  );
}

function PdfChantierCard({ chantier }: { chantier: ReportingChantier }) {
  return (
    <View style={pdfStyles.chantier} wrap={false}>
      <View style={pdfStyles.chantierHeader}>
        <View style={pdfStyles.chantierHeading}>
          <Text style={pdfStyles.chantierTitle}>{chantier.name}</Text>
          <Text style={pdfStyles.chantierMeta}>
            {formatDate(chantier.startDate)} –{" "}
            {chantier.endDate ? formatDate(chantier.endDate) : "En cours"}
          </Text>
        </View>
        <View
          style={[
            pdfStyles.badge,
            chantier.alerte === "ok"
              ? pdfStyles.badgeOk
              : chantier.alerte === "attention"
                ? pdfStyles.badgeAttention
                : pdfStyles.badgeCritical,
          ]}
        >
          <Text>
            {statusLabel(chantier.status)} · {alertLabel(chantier.alerte)}
          </Text>
        </View>
      </View>
      <View style={pdfStyles.chantierMetrics}>
        <PdfMetric label="Budget total" value={formatMoney(chantier.budgetTotal)} />
        <PdfMetric label="Prix de vente HT" value={formatMoney(chantier.prixVenteHT)} />
        <PdfMetric
          label="Budget consommé"
          value={
            chantier.budgetConsomme === null
              ? "Non calculable"
              : `${chantier.budgetConsomme.toFixed(1)} %`
          }
        />
      </View>
      <View style={pdfStyles.costBreakdown}>
        <PdfMetric label="Main-d’œuvre" value={formatMoney(chantier.coutMainOeuvre)} />
        <PdfMetric label="Sous-traitance" value={formatMoney(chantier.coutSousTraitance)} />
        <PdfMetric label="Matériaux" value={formatMoney(chantier.coutMateriaux)} />
        <PdfMetric label="Autres" value={formatMoney(chantier.coutAutres)} />
        <PdfMetric label="Total dépensé" value={formatMoney(chantier.coutTotal)} />
      </View>
      <View style={pdfStyles.chantierFooter}>
        <Text style={pdfStyles.chantierFooterLabel}>Marge estimée</Text>
        <Text style={pdfStyles.chantierFooterValue}>
          {formatPdfText(formatMoney(chantier.margeEstimee))}
          {chantier.tauxMarge === null
            ? ""
            : ` · ${chantier.tauxMarge.toFixed(1)} %`}
        </Text>
      </View>
    </View>
  );
}

function PdfFooter() {
  return (
    <View style={pdfStyles.footer} fixed>
      <Text>BTP Manager · Rapport financier</Text>
      <Text
        render={({ pageNumber, totalPages }) =>
          `Page ${pageNumber} sur ${totalPages}`
        }
      />
    </View>
  );
}

const pdfStyles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 52,
    paddingHorizontal: 36,
    color: "#292524",
    fontSize: 9,
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#e7e5e4",
    paddingBottom: 14,
    marginBottom: 16,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: "#c2410c",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  brandText: { color: "#ffffff", fontWeight: 700, fontSize: 11 },
  headerContent: { flexGrow: 1 },
  eyebrow: {
    color: "#c2410c",
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  title: { fontSize: 20, fontWeight: 700, color: "#1c1917" },
  subtitle: { color: "#57534e", marginTop: 4, fontSize: 9 },
  scope: { color: "#78716c", fontSize: 8, marginTop: 3 },
  kpis: { flexDirection: "row", gap: 8, marginBottom: 14 },
  kpi: {
    flexGrow: 1,
    flexBasis: 0,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
  },
  kpiPositive: { backgroundColor: "#ecfdf5", borderColor: "#a7f3d0" },
  kpiNegative: { backgroundColor: "#fff7ed", borderColor: "#fed7aa" },
  kpiLabel: { color: "#57534e", fontSize: 8, marginBottom: 5 },
  kpiValue: { color: "#1c1917", fontSize: 13, fontWeight: 700 },
  sectionBlock: { marginBottom: 12 },
  sectionTitle: {
    color: "#1c1917",
    fontSize: 11,
    fontWeight: 700,
    borderLeftWidth: 3,
    borderLeftColor: "#ea580c",
    paddingLeft: 7,
    marginBottom: 6,
  },
  subsection: {
    color: "#44403c",
    fontSize: 9,
    fontWeight: 700,
    marginTop: 8,
    marginBottom: 5,
  },
  table: { width: "100%", marginBottom: 4 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f5f5f4",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#d6d3d1",
  },
  tableHeaderCell: {
    paddingVertical: 6,
    paddingHorizontal: 5,
    color: "#57534e",
    fontWeight: 700,
    fontSize: 7,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e7e5e4",
  },
  tableCell: {
    paddingVertical: 6,
    paddingHorizontal: 5,
    color: "#44403c",
    fontSize: 8,
  },
  tableTotalRow: { backgroundColor: "#fff7ed", borderBottomColor: "#fed7aa" },
  tableTotalCell: { color: "#9a3412", fontWeight: 700 },
  note: { color: "#78716c", fontSize: 7, marginTop: 2 },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  metric: {
    width: "48%",
    backgroundColor: "#fafaf9",
    borderWidth: 1,
    borderColor: "#e7e5e4",
    borderRadius: 5,
    padding: 7,
    marginBottom: 1,
  },
  metricLabel: { color: "#78716c", fontSize: 7, marginBottom: 3 },
  metricValue: { color: "#292524", fontSize: 9, fontWeight: 700 },
  empty: {
    color: "#78716c",
    fontSize: 8,
    padding: 8,
    backgroundColor: "#fafaf9",
  },
  chantier: {
    borderWidth: 1,
    borderColor: "#e7e5e4",
    borderRadius: 7,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#ffffff",
  },
  chantierHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  chantierHeading: { flexGrow: 1, paddingRight: 8 },
  chantierTitle: { fontWeight: 700, fontSize: 11, color: "#1c1917" },
  chantierMeta: { color: "#78716c", fontSize: 7, marginTop: 3 },
  badge: { borderRadius: 8, paddingVertical: 4, paddingHorizontal: 6, fontSize: 7 },
  badgeOk: { backgroundColor: "#dcfce7", color: "#166534" },
  badgeAttention: { backgroundColor: "#fef3c7", color: "#92400e" },
  badgeCritical: { backgroundColor: "#fee2e2", color: "#991b1b" },
  chantierMetrics: { flexDirection: "row", gap: 6, marginBottom: 6 },
  costBreakdown: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: "#f5f5f4",
  },
  chantierFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e7e5e4",
    marginTop: 6,
    paddingTop: 6,
  },
  chantierFooterLabel: { color: "#57534e", fontSize: 8, fontWeight: 700 },
  chantierFooterValue: { color: "#9a3412", fontSize: 9, fontWeight: 700 },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e7e5e4",
    paddingTop: 6,
    color: "#78716c",
    fontSize: 7,
  },
});

function Kpi({ label, value, tone = "neutral" }: { label: string; value: string; tone?: "neutral" | "positive" | "negative" }) {
  return (
    <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
      <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">{label}</p>
      <p className={cn("mt-3 text-xl font-semibold tracking-[-0.035em] tabular-nums text-[#252823]", tone === "positive" && "text-emerald-700", tone === "negative" && "text-red-700")}>{value}</p>
    </div>
  );
}

function CostLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between border-b border-[#DEDED6] py-2 text-sm last:border-0">
      <span className="text-[#74766E]">{label}</span>
      <span className="font-semibold tabular-nums text-[#252823]">{formatMoney(value)}</span>
    </div>
  );
}

function ReportTable({ chantiers }: { chantiers: ReportingChantier[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <table className="w-full min-w-[1100px] text-sm text-[#41443D]">
        <thead className="bg-[#ECEBE5] text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#74766E]">
          <tr>
            <th className="px-4 py-3">Chantier</th>
            <th className="px-4 py-3">Statut</th>
            <th className="px-4 py-3 text-right">Vente HT</th>
            <th className="px-4 py-3 text-right">Budget consommé</th>
            <th className="px-4 py-3 text-right">Main-d&apos;œuvre</th>
            <th className="px-4 py-3 text-right">Sous-traitance</th>
            <th className="px-4 py-3 text-right">Matériaux</th>
            <th className="px-4 py-3 text-right">Total</th>
            <th className="px-4 py-3">Alerte</th>
          </tr>
        </thead>
        <tbody>
          {chantiers.map((chantier) => (
            <tr key={chantier.id} className="border-t border-[#DEDED6]">
              <td className="px-4 py-3 font-medium text-[#252823]">{chantier.name}</td>
              <td className="px-4 py-3 text-[#74766E]">{statusLabel(chantier.status)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.prixVenteHT)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{chantier.budgetConsomme === null ? "-" : `${chantier.budgetConsomme.toFixed(1)} %`}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.coutMainOeuvre)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.coutSousTraitance)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.coutMateriaux)}</td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatMoney(chantier.coutTotal)}</td>
              <td className="px-4 py-3"><span className={cn("inline-flex rounded-[4px] px-2 py-1 text-xs font-semibold", alertClass(chantier.alerte))}>{alertLabel(chantier.alerte)}</span></td>
            </tr>
          ))}
          {!chantiers.length && (
            <tr><td colSpan={9} className="px-4 py-8 text-center text-[#74766E]">Aucun chantier sur cette période.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function PayablesSection({ report }: { report: ReportingGlobal }) {
  const { sousTraitance, materiaux } = report.depensesAPayer;

  return (
    <section aria-label="Factures à payer">
      <div className="mb-4">
        <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">Factures à payer</h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Sous-traitance par chantier et matériaux regroupés par fournisseur.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
          <h3 className="mb-3 text-sm font-medium text-[#252823]">
            Sous-traitance par chantier
          </h3>
          {sousTraitance.length ? (
            <ul className="divide-y divide-[#DEDED6]">
              {sousTraitance.map((depense) => (
                <li
                  key={depense.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#252823]">
                      {depense.chantier}
                    </p>
                    <p className="truncate text-xs text-[#74766E]">
                      {depense.fournisseur}
                      {depense.description ? ` · ${depense.description}` : ""}
                    </p>
                    <p className="text-xs text-[#74766E]">
                      {formatDate(depense.date)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-semibold tabular-nums text-[#252823]">
                      {formatMoney(depense.montant)}
                    </span>
                    <Link
                      href={`/dashboard/chantiers/${depense.chantierId}/depenses#depense-${depense.id}`}
                      className="inline-flex min-h-8 items-center gap-1 rounded-[4px] border border-[#DEDED6] px-2 py-1 text-xs font-medium text-[#41443D] transition-colors hover:bg-[#F5EDE7] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                      aria-label={`Voir plus : ${depense.description || depense.fournisseur}`}
                    >
                      Voir plus <ArrowUpRight aria-hidden="true" className="size-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#74766E]">
              Aucune dépense de sous-traitance à payer.
            </p>
          )}
        </div>
        <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
          <h3 className="mb-3 text-sm font-medium text-[#252823]">
            Matériaux par fournisseur
          </h3>
          {materiaux.length ? (
            <ul className="divide-y divide-[#DEDED6]">
              {materiaux.map((groupe) => (
                <li
                  key={groupe.fournisseurId ?? groupe.fournisseur}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-[#252823]">
                      {groupe.fournisseur}
                    </p>
                    <p className="text-xs text-[#74766E]">
                      {groupe.nombreDepenses} dépense
                      {groupe.nombreDepenses === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-semibold tabular-nums text-[#252823]">
                      {formatMoney(groupe.montant)}
                    </span>
                    <Link
                      href={
                        groupe.fournisseurId
                          ? `/dashboard/contacts/${groupe.fournisseurId}`
                          : "/dashboard/contacts"
                      }
                      className="inline-flex min-h-8 items-center gap-1 rounded-[4px] border border-[#DEDED6] px-2 py-1 text-xs font-medium text-[#41443D] transition-colors hover:bg-[#F5EDE7] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                      aria-label={`Voir plus : ${groupe.fournisseur}`}
                    >
                      Voir plus <ArrowUpRight aria-hidden="true" className="size-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#74766E]">
              Aucune dépense de matériaux à payer.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function unpaidInvoiceStatusLabel(status: FactureNonEncaissee["statut"]) {
  return {
    ETABLIE: "Établie · en attente d’envoi",
    ENVOYEE: "En attente d’encaissement",
    PARTIELLEMENT_ENCAISSEE: "Règlement partiel",
    EN_RETARD: "En retard",
  }[status];
}

function UnpaidInvoicesSection({ report }: { report: ReportingGlobal }) {
  const { facturesNonEncaissees } = report;

  return (
    <section aria-label="Factures non encaissées">
      <div className="mb-4">
        <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
          Factures non encaissées
        </h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Factures de situations envoyées ou en attente de règlement.
        </p>
      </div>
      <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
        {facturesNonEncaissees.length ? (
          <ul className="divide-y divide-[#DEDED6]">
            {facturesNonEncaissees.map((facture) => (
              <li
                key={facture.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#252823]">
                    {facture.numero
                      ? `Facture ${facture.numero}`
                      : `Facture · ${facture.chantier}`}
                  </p>
                  <p className="text-xs text-[#74766E]">
                    {facture.chantier} ·{" "}
                    {unpaidInvoiceStatusLabel(facture.statut)}
                  </p>
                  <p className="text-xs text-[#74766E]">
                    Échéance :{" "}
                    {facture.dateEcheance
                      ? formatDate(facture.dateEcheance)
                      : "Non définie"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums text-[#252823]">
                    {formatMoney(facture.montantRestant)}
                  </span>
                  <Link
                    href={`/dashboard/factures/${facture.id}`}
                    className="inline-flex min-h-8 items-center gap-1 rounded-[4px] border border-[#DEDED6] px-2 py-1 text-xs font-medium text-[#41443D] transition-colors hover:bg-[#F5EDE7] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                    aria-label={`Voir plus : facture ${facture.numero ?? facture.id}`}
                  >
                    Voir plus <ArrowUpRight aria-hidden="true" className="size-3" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#74766E]">
            Aucune facture non encaissée.
          </p>
        )}
      </div>
    </section>
  );
}

export function ReportingPage() {
  const initialDates = getPresetDates("mois");
  const [preset, setPreset] = useState<ReportingPreset>("mois");
  const [dateFrom, setDateFrom] = useState(initialDates.dateFrom);
  const [dateTo, setDateTo] = useState(initialDates.dateTo);
  const [chantierId, setChantierId] = useState("all");
  const [exporting, setExporting] = useState(false);
  const periode = useMemo(() => ({ dateFrom, dateTo, ...(chantierId !== "all" ? { chantierId } : {}) }), [chantierId, dateFrom, dateTo]);
  const { data: report, isLoading, isError } = useReporting(periode);

  const changePreset = (value: ReportingPreset) => {
    setPreset(value);
    if (value !== "personnalisee") {
      const dates = getPresetDates(value);
      setDateFrom(dates.dateFrom);
      setDateTo(dates.dateTo);
    }
  };

  const exportPdf = async () => {
    if (!report) return;
    setExporting(true);
    try {
      const blob = await pdf(<ReportPdfDocument report={report} />).toBlob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `rapport_${report.dateFrom}_${report.dateTo}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px] space-y-8">
        <PageHeader
          eyebrow="Pilotage financier"
          title="Reporting entreprise"
          description="Encaissements, dépenses et activité des chantiers sur la période sélectionnée."
          action={
            <Button
              variant="outline"
              className="min-h-11 rounded-[4px] border-[#D86E3B] bg-[#D86E3B] text-[#FFFEFA] hover:border-[#252823] hover:bg-[#252823] hover:text-[#FFFEFA] focus-visible:ring-[#D86E3B]"
              onClick={() => void exportPdf()}
              disabled={!report || exporting}
            >
              <Download /> {exporting ? "Génération..." : "Exporter le PDF"}
            </Button>
          }
        />

        <section
          className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-5 sm:p-6"
          aria-label="Filtres du reporting"
        >
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
              Période du rapport
            </h2>
            <p className="text-xs leading-5 text-[#74766E]">
              Choisissez une période rapide ou définissez vos propres dates.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {reportingPresets.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={preset === option.value}
                onClick={() => changePreset(option.value)}
                className={cn(
                  "flex min-h-16 flex-col items-start justify-center rounded-[4px] border px-3 py-2 text-left transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]",
                  preset === option.value
                    ? "border-[#D86E3B] bg-[#F5EDE7] text-[#252823]"
                    : "border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#F6F5F1]",
                )}
              >
                <span className="text-sm font-medium">{option.label}</span>
                <span
                  className={cn(
                    "mt-0.5 text-xs",
                    preset === option.value
                      ? "text-[#41443D]"
                      : "text-[#74766E]",
                  )}
                >
                  {option.description}
                </span>
              </button>
            ))}
          </div>

          {preset === "personnalisee" && (
            <div className="mt-4 grid gap-3 rounded-md bg-[#ECEBE5] p-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-[#41443D]">
                Date de début
                <Input
                  type="date"
                  className="mt-1 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
                  value={dateFrom}
                  max={dateTo}
                  onChange={(event) => setDateFrom(event.target.value)}
                />
              </label>
              <label className="text-xs font-medium text-[#41443D]">
                Date de fin
                <Input
                  type="date"
                  className="mt-1 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
                  value={dateTo}
                  min={dateFrom}
                  onChange={(event) => setDateTo(event.target.value)}
                />
              </label>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2 border-t border-[#DEDED6] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#74766E]" aria-live="polite">
              Données du {formatDate(dateFrom)} au {formatDate(dateTo)}
            </p>
            <label className="flex items-center gap-3 text-xs font-medium text-[#41443D]">
              Chantier
              <select
                className="h-10 min-w-48 rounded-[4px] border border-[#DEDED6] bg-[#FFFEFA] px-3 text-sm font-normal text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                value={chantierId}
                onChange={(event) => setChantierId(event.target.value)}
              >
                <option value="all">Tous les chantiers</option>
                {report?.chantiers.map((chantier) => (
                  <option key={chantier.id} value={chantier.id}>
                    {chantier.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {isError && <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">Impossible de charger le reporting.</p>}
        {isLoading && <p className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-8 text-center text-sm text-[#74766E]">Chargement du reporting...</p>}
        {report && !isLoading && (
          <>
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <Kpi label="Prix de vente HT" value={formatMoney(report.prixVenteHT)} tone="positive" />
              <Kpi label="Coût réel" value={formatMoney(report.coutTotal)} tone="negative" />
              <Kpi label="Marge estimée" value={formatMoney(report.margeEstimee)} tone={report.margeEstimee >= 0 ? "positive" : "negative"} />
              <Kpi label="Taux de marge" value={report.tauxMarge == null ? "-" : `${report.tauxMarge.toFixed(1)} %`} tone={report.margeEstimee >= 0 ? "positive" : "negative"} />
              <Kpi label="Sorties période" value={formatMoney(report.totalSorties)} tone="negative" />
              <Kpi label="Solde net période" value={formatMoney(report.soldeNet)} tone={report.soldeNet >= 0 ? "positive" : "negative"} />
            </section>

            <section className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
              <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                      Entrées et sorties
                    </h2>
                    <p className="mt-1 text-xs text-[#74766E]">
                      Évolution quotidienne de la période
                    </p>
                  </div>
                  <WalletCards aria-hidden="true" className="size-5 shrink-0 text-[#D86E3B]" />
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={report.serie}
                      margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#DEDED6"
                      />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value: string) => value.slice(5)}
                        tick={{ fontSize: 10, fill: "#74766E" }}
                        axisLine={{ stroke: "#DEDED6" }}
                        tickLine={{ stroke: "#DEDED6" }}
                      />
                      <YAxis
                        tickFormatter={(value: number) => `${value} €`}
                        tick={{ fontSize: 10, fill: "#74766E" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value) =>
                          formatMoney(
                            typeof value === "number"
                              ? value
                              : Number(value) || 0,
                          )
                        }
                        labelFormatter={(value) => formatDate(String(value))}
                        contentStyle={{
                          backgroundColor: "#FFFEFA",
                          border: "1px solid #DEDED6",
                          borderRadius: "4px",
                        }}
                        labelStyle={{ color: "#252823" }}
                        itemStyle={{ color: "#41443D" }}
                      />
                      <Legend
                        wrapperStyle={{ color: "#74766E", fontSize: "12px" }}
                      />
                      <Bar
                        dataKey="entrees"
                        name="Entrées"
                        fill="#D86E3B"
                        radius={[3, 3, 0, 0]}
                      />
                      <Bar
                        dataKey="sorties"
                        name="Sorties"
                        fill="#41443D"
                        radius={[3, 3, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-medium tracking-[-0.02em] text-[#252823]">
                      Répartition des entrées
                    </h2>
                    <span className="text-sm font-semibold tabular-nums text-emerald-700">
                      {formatMoney(report.totalEntrees)}
                    </span>
                  </div>
                  <p className="mb-2 text-xs text-[#74766E]">
                    Encaissements par type de facture
                  </p>
                  {report.repartitionEntrees ? (
                    <>
                      <CostLine
                        label="Factures de situation"
                        value={report.repartitionEntrees.situations}
                      />
                      <CostLine
                        label="Retours de garantie"
                        value={report.repartitionEntrees.retoursGarantie}
                      />
                    </>
                  ) : (
                    <p className="text-sm text-amber-800">
                      Détail indisponible. Actualisez le reporting après le
                      redémarrage de l&apos;API.
                    </p>
                  )}
                </div>
                <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
                  <h2 className="mb-3 text-sm font-medium tracking-[-0.02em] text-[#252823]">
                    Répartition des sorties
                  </h2>
                  <CostLine
                    label="Main-d&apos;œuvre interne"
                    value={report.coutMainOeuvre}
                  />
                  <CostLine
                    label="Sous-traitance"
                    value={report.coutSousTraitance}
                  />
                  <CostLine
                    label="Matériaux"
                    value={report.coutMateriaux}
                  />
                  <CostLine label="Autres" value={report.coutAutres} />
                  <CostLine label="Total" value={report.coutTotal} />
                </div>
              </div>
            </section>

            <PayablesSection report={report} />
            <UnpaidInvoicesSection report={report} />

            <section>
              <div className="mb-4">
                <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                  Chantiers concernés
                </h2>
                <p className="mt-1 text-xs text-[#74766E]">
                  Chantiers commencés, terminés ou actifs pendant la période.
                </p>
              </div>
              <ReportTable chantiers={report.chantiers} />
            </section>
          </>
        )}
      </div>
    </div>
  );
}