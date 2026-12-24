"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CompanyField } from "@/features/company/components/company-profile-fields";
import type {
  CompanyProfile,
  CompanyProfileFormValues,
} from "@/features/company/schemas";

export function CompanyProfileReadOnlySection({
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

export function CompanyProfileEditableSection({
  title,
  fields,
  register,
  errors,
}: {
  title: string;
  fields: CompanyField[];
  register: UseFormRegister<CompanyProfileFormValues>;
  errors: FieldErrors<CompanyProfileFormValues>;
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
