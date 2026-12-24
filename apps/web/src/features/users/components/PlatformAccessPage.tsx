"use client";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { useCompanyProfile } from "@/features/company/hooks/useCompanyProfile";
import { AccessSupportRequest } from "@/features/users/components/AccessSupportRequest";
import { CompanyAccountsTable } from "@/features/users/components/CompanyAccountsTable";
import { PlanCapacityCards } from "@/features/users/components/PlanCapacityCards";
import { useCompanyAccounts } from "@/features/users/hooks/useCompanyAccounts";
import { useAuthStore } from "@/stores/auth.store";

export function PlatformAccessPage() {
  const user = useAuthStore((state) => state.user);
  const companyId = user?.companyId;
  const accountsQuery = useCompanyAccounts(companyId);
  const planQuery = useCompanyPlan();
  const profileQuery = useCompanyProfile(companyId);
  const isLoading = accountsQuery.isPending || planQuery.isPending;
  const errorQuery = accountsQuery.isError ? accountsQuery : planQuery;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Administration de l’entreprise"
          title="Accès à la plateforme"
          description="Consultez les comptes de votre équipe, leurs rôles et les places incluses dans votre forfait."
        />
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                aria-hidden="true"
                className="h-36 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
              />
            ))}
          </div>
        ) : errorQuery.isError ? (
          <section
            role="alert"
            className="rounded-lg border border-red-200 bg-[#FFFEFA] p-5 text-sm text-red-700"
          >
            <p>
              Impossible de charger les comptes ou les capacités du forfait.
            </p>
            <p className="mt-1 text-xs">
              {errorQuery.error instanceof Error
                ? errorQuery.error.message
                : "Une erreur inattendue est survenue."}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 rounded-[4px]"
              onClick={() => {
                void Promise.all([
                  accountsQuery.refetch(),
                  planQuery.refetch(),
                ]);
              }}
            >
              Réessayer
            </Button>
          </section>
        ) : accountsQuery.data && planQuery.data ? (
          <div className="space-y-6">
            <PlanCapacityCards plan={planQuery.data} />
            <CompanyAccountsTable
              accounts={accountsQuery.data}
              companyName={profileQuery.data?.name}
            />
          </div>
        ) : null}
        <AccessSupportRequest
          companyName={profileQuery.data?.name}
          requester={user}
        />
      </div>
    </div>
  );
}
