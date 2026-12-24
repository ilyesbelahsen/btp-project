"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CompanyProfileEditableSection,
} from "@/features/company/components/CompanyProfileSections";
import {
  CONTACT_FIELDS,
  IDENTITY_FIELDS,
} from "@/features/company/components/company-profile-fields";
import {
  apiErrorMessage,
  toFormValues,
  toUpdateDto,
} from "@/features/company/components/company-profile-form.utils";
import { useUpdateCompanyProfile } from "@/features/company/hooks/useCompanyProfile";
import {
  CompanyProfileFormSchema,
  type CompanyProfile,
  type CompanyProfileFormValues,
} from "@/features/company/schemas";

export function CompanyProfileEditor({
  profile,
  companyId,
}: {
  profile: CompanyProfile;
  companyId: string;
}) {
  const mutation = useUpdateCompanyProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<CompanyProfileFormValues>({
    resolver: zodResolver(CompanyProfileFormSchema),
    defaultValues: toFormValues(profile),
  });

  function submit(values: CompanyProfileFormValues) {
    mutation.mutate(
      { companyId, dto: toUpdateDto(values) },
      { onSuccess: (updatedProfile) => reset(toFormValues(updatedProfile)) },
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <CompanyProfileEditableSection
        title="Identité et immatriculation"
        fields={IDENTITY_FIELDS}
        register={register}
        errors={errors}
      />
      <CompanyProfileEditableSection
        title="Adresse et coordonnées"
        fields={CONTACT_FIELDS}
        register={register}
        errors={errors}
      />
      {mutation.isError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {apiErrorMessage(mutation.error)}
        </p>
      )}
      {mutation.isSuccess && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          Les informations de l’entreprise ont été enregistrées.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#74766E]">
          Entreprise créée le{" "}
          {new Date(profile.createdAt).toLocaleDateString("fr-FR")}
        </p>
        <Button
          type="submit"
          className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
          disabled={mutation.isPending || !isDirty}
        >
          {mutation.isPending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Enregistrer les informations
        </Button>
      </div>
    </form>
  );
}
