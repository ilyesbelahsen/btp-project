import { Document } from "@react-pdf/renderer";
import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { formatDate } from "@/features/rapport/reporting.utils";
import { ReportingPdfChantiersPage } from "@/features/rapport/components/ReportingPdfChantiersPage";
import { ReportingPdfFinancialPage } from "@/features/rapport/components/ReportingPdfFinancialPage";
import { ReportingPdfPayablesPage } from "@/features/rapport/components/ReportingPdfPayablesPage";

export function ReportingPdfDocument({
  report,
}: {
  report: ReportingGlobal;
}) {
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
      <ReportingPdfFinancialPage report={report} scope={chantierScope} />
      <ReportingPdfChantiersPage report={report} scope={chantierScope} />
      <ReportingPdfPayablesPage report={report} scope={chantierScope} />
    </Document>
  );
}
