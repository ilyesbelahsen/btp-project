import { Text, View } from "@react-pdf/renderer";
import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { formatDate } from "@/features/rapport/reporting.utils";
import { reportingPdfStyles as styles } from "@/features/rapport/components/reporting-pdf.styles";

export function formatPdfText(value: string): string {
  return value.replace(/[\u00a0\u202f]/g, " ");
}

export function PdfHeader({
  report,
  scope,
  section,
}: {
  report: ReportingGlobal;
  scope: string;
  section: string;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.brandMark}>
        <Text style={styles.brandText}>BTP</Text>
      </View>
      <View style={styles.headerContent}>
        <Text style={styles.eyebrow}>BTP MANAGER · REPORTING</Text>
        <Text style={styles.title}>{section}</Text>
        <Text style={styles.subtitle}>
          Du {formatDate(report.dateFrom)} au {formatDate(report.dateTo)}
        </Text>
        <Text style={styles.scope}>Périmètre : {scope}</Text>
      </View>
    </View>
  );
}

export function PdfKpi({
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
        styles.kpi,
        tone === "positive" ? styles.kpiPositive : styles.kpiNegative,
      ]}
    >
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={styles.kpiValue}>{formatPdfText(value)}</Text>
    </View>
  );
}

export function PdfMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{formatPdfText(value)}</Text>
    </View>
  );
}

export function PdfSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.sectionBlock}>
      <Text style={styles.sectionTitle} wrap={false}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export function PdfFooter() {
  return (
    <View style={styles.footer} fixed>
      <Text>BTP Manager · Rapport financier</Text>
      <Text
        render={({ pageNumber, totalPages }) =>
          `Page ${pageNumber} sur ${totalPages}`
        }
      />
    </View>
  );
}
