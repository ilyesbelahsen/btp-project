"use client";

import { PageHeader } from "@/components/shared/PageHeader";
import { useOuvriers } from "@/features/ouvriers/hooks/useOuvriers";
import { IndemniteAffectationForm } from "@/features/paie/components/IndemniteAffectationForm";
import { IndemniteAffectationsTable } from "@/features/paie/components/IndemniteAffectationsTable";
import { IndemniteCatalogSection } from "@/features/paie/components/IndemniteCatalogSection";
import {
  useIndemniteAffectations,
  useIndemnites,
} from "@/features/paie/indemnites.hooks";

export function IndemnitesPage() {
  const { data: indemnites, isLoading: loadingIndemnites } = useIndemnites();
  const { data: affectations, isLoading: loadingAffectations } =
    useIndemniteAffectations();
  const { data: ouvriers } = useOuvriers();

  return (
    <main className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          eyebrow="Paramétrage paie"
          title="Indemnités"
          description="Gérez le catalogue puis affectez plusieurs indemnités aux ouvriers sur une période."
        />
        <IndemniteCatalogSection
          indemnites={indemnites}
          isLoading={loadingIndemnites}
        />
        <IndemniteAffectationForm indemnites={indemnites} ouvriers={ouvriers} />
        <IndemniteAffectationsTable
          affectations={affectations}
          isLoading={loadingAffectations}
        />
      </div>
    </main>
  );
}