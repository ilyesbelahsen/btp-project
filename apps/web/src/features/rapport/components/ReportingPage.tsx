"use client";

import { useMemo, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { PayablesSection } from "@/features/rapport/components/PayablesSection";
import { ReportTable } from "@/features/rapport/components/ReportingSummary";
import { ReportingFilters } from "@/features/rapport/components/ReportingFilters";
import { ReportingFinancialSection } from "@/features/rapport/components/ReportingFinancialSection";
import { ReportingKpiGrid } from "@/features/rapport/components/ReportingKpiGrid";
import { ReportingPdfDocument } from "@/features/rapport/components/ReportingPdfDocument";
import { UnpaidInvoicesSection } from "@/features/rapport/components/UnpaidInvoicesSection";
import { useReporting } from "@/features/rapport/reporting.hooks";
import { createReportingReturnQuery, type ReportingFilters as ReportingFilterValues, type ReportingPreset } from "@/features/rapport/reporting-navigation";
import { getPresetDates } from "@/features/rapport/reporting.utils";

export function ReportingPage({
  initialFilters,
}: {
  initialFilters?: ReportingFilterValues;
}) {
  const initialDates = getPresetDates("mois");
  const [preset, setPreset] = useState<ReportingPreset>(
    initialFilters?.preset ?? "mois",
  );
  const [dateFrom, setDateFrom] = useState(
    initialFilters?.dateFrom ?? initialDates.dateFrom,
  );
  const [dateTo, setDateTo] = useState(
    initialFilters?.dateTo ?? initialDates.dateTo,
  );
  const [chantierId, setChantierId] = useState(
    initialFilters?.chantierId ?? "all",
  );
  const [exporting, setExporting] = useState(false);
  const periode = useMemo(
    () => ({
      dateFrom,
      dateTo,
      ...(chantierId !== "all" ? { chantierId } : {}),
    }),
    [chantierId, dateFrom, dateTo],
  );
  const reportingReturnQuery = createReportingReturnQuery({
    preset,
    dateFrom,
    dateTo,
    chantierId,
  });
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
      const blob = await pdf(<ReportingPdfDocument report={report} />).toBlob();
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
        <ReportingFilters
          preset={preset}
          dateFrom={dateFrom}
          dateTo={dateTo}
          chantierId={chantierId}
          chantiers={report?.chantiers ?? []}
          onPresetChange={changePreset}
          onDateFromChange={setDateFrom}
          onDateToChange={setDateTo}
          onChantierChange={setChantierId}
        />
        {isError && (
          <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
            Impossible de charger le reporting.
          </p>
        )}
        {isLoading && (
          <p className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-8 text-center text-sm text-[#74766E]">
            Chargement du reporting...
          </p>
        )}
        {report && !isLoading && (
          <>
            <ReportingKpiGrid report={report} />
            <ReportingFinancialSection report={report} />
            <PayablesSection
              report={report}
              reportingReturnQuery={reportingReturnQuery}
            />
            <UnpaidInvoicesSection
              report={report}
              reportingReturnQuery={reportingReturnQuery}
            />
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