import { Page, Text } from "@react-pdf/renderer";
import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { formatDate, formatMoney, unpaidInvoiceStatusLabel } from "@/features/rapport/reporting.utils";
import {
  PdfFooter,
  PdfHeader,
  PdfSection,
} from "@/features/rapport/components/ReportingPdfShared";
import { PdfTable } from "@/features/rapport/components/ReportingPdfTable";
import { reportingPdfStyles as styles } from "@/features/rapport/components/reporting-pdf.styles";

export function ReportingPdfPayablesPage({
  report,
  scope,
}: {
  report: ReportingGlobal;
  scope: string;
}) {
  return (
    <Page size="A4" style={styles.page}>
      <PdfHeader
        report={report}
        scope={scope}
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
            facture.dateEcheance
              ? formatDate(facture.dateEcheance)
              : "Non définie",
            formatMoney(facture.montantRestant),
          ])}
          emptyMessage="Aucune facture non encaissée."
        />
      </PdfSection>
      <PdfSection title="Dépenses restant à payer">
        <Text style={styles.subsection}>Sous-traitance par chantier</Text>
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
        <Text style={styles.subsection}>Matériaux par fournisseur</Text>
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
  );
}
