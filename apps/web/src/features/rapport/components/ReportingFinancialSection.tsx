import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { ReportingCashflowChart } from "@/features/rapport/components/ReportingCashflowChart";
import { ReportingCostBreakdown } from "@/features/rapport/components/ReportingCostBreakdown";

export function ReportingFinancialSection({
  report,
}: {
  report: ReportingGlobal;
}) {
  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
      <ReportingCashflowChart serie={report.serie} />
      <ReportingCostBreakdown report={report} />
    </section>
  );
}
