"use client";

import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { CompanyProfileEditor } from "@/features/company/components/CompanyProfileEditor";
import {
  CompanyProfileReadOnlySection,
} from "@/features/company/components/CompanyProfileSections";
import {
  CONTACT_FIELDS,
  IDENTITY_FIELDS,
} from "@/features/company/components/company-profile-fields";
import {
  useCompanyProfile,
} from "@/features/company/hooks/useCompanyProfile";
import type { CompanyProfile } from "@/features/company/schemas";
import { useAuthStore } from "@/stores/auth.store";

function CompanyProfileReadOnly({ profile }: { profile: CompanyProfile }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        Vous consultez les informations de l’entreprise. Leur modification est
        réservée au patron ou à l’administrateur.
      </div>
      <CompanyProfileReadOnlySection
        title="Identité et immatriculation"
        fields={IDENTITY_FIELDS}
        profile={profile}
      />
      <CompanyProfileReadOnlySection
        title="Adresse et coordonnées"
        fields={CONTACT_FIELDS}
        profile={profile}
      />
      <p className="text-xs text-[#74766E]">
        Entreprise créée le{" "}
        {new Date(profile.createdAt).toLocaleDateString("fr-FR")}
      </p>
    </div>
  );
}

export function CompanyProfilePage() {
  const user = useAuthStore((state) => state.user);
  const companyId = user?.companyId;
  const canEdit = user?.role === "ADMIN" || user?.role === "PATRON";
  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useCompanyProfile(companyId);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[960px]">
        <div className="mb-7">
          <PageHeader
            eyebrow="Espace entreprise"
            title={profile?.name ?? "Mon entreprise"}
            description="Retrouvez ici l’identité légale et les coordonnées de votre entreprise."
            leading={
              <div className="grid size-11 place-items-center rounded-lg bg-[#252823] text-[#FFFEFA]">
                <Building2 className="size-5" />
              </div>
            }
          />
        </div>
        {isLoading && (
          <div
            role="status"
            className="h-56 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
          />
        )}
        {isError && (
          <section
            role="alert"
            className="rounded-lg border border-red-200 bg-[#FFFEFA] p-5 text-sm text-red-700"
          >
            <p>Impossible de charger les informations de l’entreprise.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 rounded-[4px]"
              onClick={() => void refetch()}
            >
              Réessayer
            </Button>
          </section>
        )}
        {profile && companyId &&
          (canEdit ? (
            <CompanyProfileEditor
              key={profile.updatedAt}
              profile={profile}
              companyId={companyId}
            />
          ) : (
            <CompanyProfileReadOnly profile={profile} />
          ))}
      </div>
    </div>
  );
}
