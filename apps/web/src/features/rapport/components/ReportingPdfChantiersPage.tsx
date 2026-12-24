import { Page, Text } from "@react-pdf/renderer";
import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { PdfChantierCard } from "@/features/rapport/components/ReportingPdfChantierCard";
import {
  PdfFooter,
  PdfHeader,
} from "@/features/rapport/components/ReportingPdfShared";
import { reportingPdfStyles as styles } from "@/features/rapport/components/reporting-pdf.styles";

export function ReportingPdfChantiersPage({
  report,
  scope,
}: {
  report: ReportingGlobal;
  scope: string;
}) {
  return (
    <Page size="A4" style={styles.page}>
      <PdfHeader report={report} scope={scope} section="Détail des chantiers" />
      {report.chantiers.length ? (
        report.chantiers.map((chantier) => (
          <PdfChantierCard key={chantier.id} chantier={chantier} />
        ))
      ) : (
        <Text style={styles.empty}>
          Aucun chantier concerné par cette période.
        </Text>
      )}
      <PdfFooter />
    </Page>
  );
}
