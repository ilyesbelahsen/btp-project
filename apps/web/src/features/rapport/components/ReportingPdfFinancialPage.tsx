import { Page, Text, View } from "@react-pdf/renderer";
import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { formatDate, formatMoney } from "@/features/rapport/reporting.utils";
import {
  PdfFooter,
  PdfHeader,
  PdfKpi,
  PdfMetric,
  PdfSection,
  formatPdfText,
} from "@/features/rapport/components/ReportingPdfShared";
import { PdfTable } from "@/features/rapport/components/ReportingPdfTable";
import { reportingPdfStyles as styles } from "@/features/rapport/components/reporting-pdf.styles";

export function ReportingPdfFinancialPage({
  report,
  scope,
}: {
  report: ReportingGlobal;
  scope: string;
}) {
  return (
    <Page size="A4" style={styles.page}>
      <PdfHeader report={report} scope={scope} section="Synthèse financière" />
      <View style={styles.kpis}>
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
        <Text style={styles.note}>
          Coût total comptabilisé des chantiers :{" "}
          {formatPdfText(formatMoney(report.coutTotal))}
        </Text>
      </PdfSection>
      <PdfSection title="Budget et rentabilité">
        <View style={styles.metricGrid}>
          <PdfMetric
            label="Budget total"
            value={formatMoney(report.budgetTotal)}
          />
          <PdfMetric
            label="Prix de vente HT"
            value={formatMoney(report.prixVenteHT)}
          />
          <PdfMetric
            label="Marge estimée"
            value={formatMoney(report.margeEstimee)}
          />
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
  );
}
