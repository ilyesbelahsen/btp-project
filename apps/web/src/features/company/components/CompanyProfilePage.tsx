"use client";

import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, LoaderCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  useCompanyProfile,
  useUpdateCompanyProfile,
} from "@/features/company/hooks/useCompanyProfile";
import {
  CompanyProfileFormSchema,
  type CompanyProfile,
  type CompanyProfileFormValues,
  type UpdateCompanyProfileDto,
} from "@/features/company/schemas";
import { useAuthStore } from "@/stores/auth.store";

type CompanyField = {
  name: keyof CompanyProfileFormValues;
  label: string;
  type?: "text" | "email" | "tel" | "url";
  required?: boolean;
};

const IDENTITY_FIELDS: CompanyField[] = [
  { name: "name", label: "Nom affiché", required: true },
  { name: "legalName", label: "Raison sociale" },
  { name: "legalForm", label: "Forme juridique" },
  { name: "siret", label: "SIRET" },
  { name: "vatNumber", label: "N° de TVA intracommunautaire" },
];

const CONTACT_FIELDS: CompanyField[] = [
  { name: "address", label: "Adresse" },
  { name: "addressComplement", label: "Complément d’adresse" },
  { name: "postalCode", label: "Code postal" },
  { name: "city", label: "Ville" },
  { name: "phone", label: "Téléphone", type: "tel" },
  { name: "email", label: "E-mail", type: "email" },
  { name: "website", label: "Site internet", type: "url" },
];

function toFormValues(profile: CompanyProfile): CompanyProfileFormValues {
  return {
    name: profile.name,
    legalName: profile.legalName ?? "",
    legalForm: profile.legalForm ?? "",
    siret: profile.siret ?? "",
    vatNumber: profile.vatNumber ?? "",
    address: profile.address ?? "",
    addressComplement: profile.addressComplement ?? "",
    postalCode: profile.postalCode ?? "",
    city: profile.city ?? "",
    phone: profile.phone ?? "",
    email: profile.email ?? "",
    website: profile.website ?? "",
  };
}

function toUpdateDto(
  values: CompanyProfileFormValues,
): UpdateCompanyProfileDto {
  return {
    name: values.name,
    legalName: values.legalName || null,
    legalForm: values.legalForm || null,
    siret: values.siret || null,
    vatNumber: values.vatNumber || null,
    address: values.address || null,
    addressComplement: values.addressComplement || null,
    postalCode: values.postalCode || null,
    city: values.city || null,
    phone: values.phone || null,
    email: values.email || null,
    website: values.website || null,
  };
}

function apiErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (message) return message;
  }
  return "L’enregistrement a échoué. Vérifiez les informations et réessayez.";
}

function ReadOnlySection({
  title,
  fields,
  profile,
}: {
  title: string;
  fields: CompanyField[];
  profile: CompanyProfile;
}) {
  return (
    <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <h2 className="mb-4 text-sm font-semibold text-[#252823]">{title}</h2>
      <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className="min-w-0">
            <dt className="text-xs text-[#74766E]">{field.label}</dt>
            <dd className="mt-1 break-words text-sm font-medium text-[#252823]">
              {profile[field.name] || "Non renseigné"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function EditableSection({
  title,
  fields,
  register,
  errors,
}: {
  title: string;
  fields: CompanyField[];
  register: ReturnType<typeof useForm<CompanyProfileFormValues>>["register"];
  errors: ReturnType<
    typeof useForm<CompanyProfileFormValues>
  >["formState"]["errors"];
}) {
  return (
    <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <h2 className="mb-4 text-sm font-semibold text-[#252823]">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className="flex min-w-0 flex-col gap-1.5">
            <Label
              htmlFor={`company-${field.name}`}
              className="text-xs text-[#41443D]"
            >
              {field.label}
              {field.required ? " *" : ""}
            </Label>
            <Input
              id={`company-${field.name}`}
              type={field.type ?? "text"}
              maxLength={
                field.name === "name"
                  ? 120
                  : field.name === "legalName" ||
                      field.name === "address" ||
                      field.name === "addressComplement"
                    ? 160
                    : undefined
              }
              required={field.required}
              aria-invalid={Boolean(errors[field.name])}
              className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
              {...register(field.name)}
            />
            {errors[field.name]?.message && (
              <p className="text-xs text-destructive">
                {errors[field.name]?.message}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function CompanyProfileEditor({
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
      <EditableSection
        title="Identité et immatriculation"
        fields={IDENTITY_FIELDS}
        register={register}
        errors={errors}
      />
      <EditableSection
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

function CompanyProfileReadOnly({ profile }: { profile: CompanyProfile }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        Vous consultez les informations de l’entreprise. Leur modification est
        réservée au patron ou à l’administrateur.
      </div>
      <ReadOnlySection
        title="Identité et immatriculation"
        fields={IDENTITY_FIELDS}
        profile={profile}
      />
      <ReadOnlySection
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
        {profile &&
          companyId &&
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
