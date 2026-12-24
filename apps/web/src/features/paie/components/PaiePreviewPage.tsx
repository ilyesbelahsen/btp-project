"use client";

import { PaieExportActions } from "@/features/paie/components/PaieExportActions";
import { PaiePreviewFilters } from "@/features/paie/components/PaiePreviewFilters";
import { PaiePreviewResults } from "@/features/paie/components/PaiePreviewResults";
import { PaiePeriodSelector } from "@/features/paie/components/PaiePeriodSelector";
import { formatDateFr } from "@/features/paie/components/paie-period";
import { PageHeader } from "@/components/shared/PageHeader";
import { usePaiePreviewPage } from "@/features/paie/hooks/usePaiePreviewPage";

export function PaiePreviewPage() {
  const paie = usePaiePreviewPage();

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Préparation comptable"
          title="Prévisualisation paie"
          description="Heures validées totales, heures pointées par zone et indemnités par ouvrier"
        />
        <section
          className="grid max-w-5xl gap-3 md:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)]"
          aria-label="Période de paie"
        >
          <div className="min-w-0">
            <PaiePeriodSelector
              preset={paie.preset}
              periode={paie.periode}
              onPresetChange={paie.setPreset}
              onCustomChange={paie.setCustomPeriode}
            />
          </div>
          <p className="font-mono text-[11px] text-[#74766E] md:col-span-3">
            {formatDateFr(paie.periode.dateFrom)} → {formatDateFr(paie.periode.dateTo)}
          </p>
        </section>
        <PaiePreviewFilters
          rows={paie.list}
          chantiers={paie.chantiers}
          userFilter={paie.userFilter}
          chantierFilter={paie.chantierFilter}
          onUserFilterChange={paie.setUserFilter}
          onChantierFilterChange={paie.setChantierFilter}
        />
        <PaiePreviewResults
          isLoading={paie.isLoading}
          isError={paie.isError}
          rows={paie.filteredList}
          zones={paie.zones}
          collapsedZones={paie.collapsedZones}
          onToggleZone={paie.toggleZone}
          indemnites={paie.indemnites}
          collapsedIndemnites={paie.collapsedIndemnites}
          expandedIndemnites={paie.expandedIndemnites}
          onToggleIndemnite={paie.toggleIndemnite}
        />
        {paie.filteredList.length > 0 && (
          <PaieExportActions
            rows={paie.list}
            periode={paie.periode}
            onCsv={() => paie.runExport("csv")}
            onExcel={() => paie.runExport("excel")}
            isPending={paie.isExportPending}
          />
        )}
      </div>
    </div>
  );
}
