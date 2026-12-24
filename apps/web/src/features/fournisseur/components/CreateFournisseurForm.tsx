"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useWatch } from "react-hook-form";
import { useCreateFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateFournisseurSchema,
  type CreateFournisseurFormData,
  type CreateFournisseurFormInput,
} from "@/features/fournisseur/schemas";

const dialogControlClassName =
  "h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]";

export function CreateFournisseurForm({
  onCreated,
  embedded = false,
}: {
  onCreated?: () => void;
  embedded?: boolean;
}) {
  const mutation = useCreateFournisseur();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateFournisseurFormInput, unknown, CreateFournisseurFormData>({
    resolver: zodResolver(CreateFournisseurSchema),
    defaultValues: {
      companyName: "",
      commercialFirstName: "",
      commercialLastName: "",
      commercialPhone: "",
      commercialEmail: "",
      domaine: "",
      fonction: "",
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      type: "MATERIAUX",
    },
  });
  const type = useWatch({ control, name: "type" });

  async function submit(values: CreateFournisseurFormData) {
    const contact =
      values.type === "MATERIAUX"
        ? {
            type: values.type,
            companyName: values.companyName,
            commercialFirstName: values.commercialFirstName,
            commercialLastName: values.commercialLastName,
            commercialPhone: values.commercialPhone || undefined,
            commercialEmail: values.commercialEmail || undefined,
            domaine: values.domaine || undefined,
          }
        : {
            type: values.type,
            firstName: values.firstName,
            lastName: values.lastName,
            fonction: values.fonction || undefined,
            phone: values.phone || undefined,
            email: values.email || undefined,
          };
    await mutation.mutateAsync(contact);
    reset();
    onCreated?.();
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className={
        embedded
          ? "space-y-4"
          : "rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
      }
    >
      {!embedded && (
        <>
          <h2 className="text-sm font-semibold text-stone-900">
            Ajouter un contact
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Renseignez les coordonnées du fournisseur ou du sous-traitant.
          </p>
        </>
      )}

      <div
        className={
          embedded
            ? "grid gap-4 sm:grid-cols-2"
            : "mt-4 grid gap-4 sm:grid-cols-2"
        }
      >
        <div className="flex flex-col gap-1 sm:col-span-2">
          <Label htmlFor="fournisseur-type">
            Type de contact
            <RequiredMark />
          </Label>
          <Select
            id="fournisseur-type"
            required
            className={embedded ? dialogControlClassName : undefined}
            {...register("type")}
          >
            <option value="MATERIAUX">Fournisseur</option>
            <option value="SOUS_TRAITANCE">Sous-traitant</option>
          </Select>
        </div>
        {type === "MATERIAUX" ? (
          <>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <Label htmlFor="fournisseur-company">
                Nom de la société
                <RequiredMark />
              </Label>
              <Input
                id="fournisseur-company"
                required
                autoComplete="organization"
                className={embedded ? dialogControlClassName : undefined}
                {...register("companyName")}
              />
              {errors.companyName && (
                <p className="text-xs text-destructive">
                  {errors.companyName.message}
                </p>
              )}
            </div>
            <ContactField
              label="Prénom du commercial"
              name="commercialFirstName"
              register={register}
              error={errors.commercialFirstName?.message}
              required
              embedded={embedded}
            />
            <ContactField
              label="Nom du commercial"
              name="commercialLastName"
              register={register}
              error={errors.commercialLastName?.message}
              required
              embedded={embedded}
            />
            <ContactField
              label="Téléphone du commercial"
              name="commercialPhone"
              register={register}
              error={errors.commercialPhone?.message}
              type="tel"
              required
              embedded={embedded}
            />
            <ContactField
              label="Adresse mail du commercial"
              name="commercialEmail"
              register={register}
              error={errors.commercialEmail?.message}
              type="email"
              embedded={embedded}
            />
            <ContactField
              label="Domaine d’activité"
              name="domaine"
              register={register}
              error={errors.domaine?.message}
              required
              embedded={embedded}
            />
          </>
        ) : (
          <>
            <ContactField
              label="Nom"
              name="lastName"
              register={register}
              error={errors.lastName?.message}
              autoComplete="family-name"
              required
              embedded={embedded}
            />
            <ContactField
              label="Prénom"
              name="firstName"
              register={register}
              error={errors.firstName?.message}
              autoComplete="given-name"
              required
              embedded={embedded}
            />
            <ContactField
              label="Fonction"
              name="fonction"
              register={register}
              error={errors.fonction?.message}
              required
              embedded={embedded}
            />
            <ContactField
              label="Téléphone"
              name="phone"
              register={register}
              error={errors.phone?.message}
              type="tel"
              required
              embedded={embedded}
            />
            <ContactField
              label="Adresse mail"
              name="email"
              register={register}
              error={errors.email?.message}
              type="email"
              embedded={embedded}
            />
          </>
        )}
        <Button
          type="submit"
          disabled={mutation.isPending}
          className={`h-11 rounded-[4px] sm:col-span-2 sm:justify-self-start ${
            embedded
              ? "bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823] focus-visible:ring-[#D86E3B]"
              : ""
          }`}
        >
          <Plus className="size-4" />
          {mutation.isPending ? "Ajout…" : "Ajouter le contact"}
        </Button>
      </div>
      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          Impossible d&apos;ajouter ce fournisseur. Réessayez.
        </p>
      )}
    </form>
  );
}

function ContactField({
  label,
  name,
  register,
  error,
  type = "text",
  autoComplete,
  required = false,
  embedded = false,
}: {
  label: string;
  name: keyof CreateFournisseurFormInput;
  register: ReturnType<typeof useForm<CreateFournisseurFormInput>>["register"];
  error?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  embedded?: boolean;
}) {
  const id = `fournisseur-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>
        {label}
        {required ? <RequiredMark /> : null}
      </Label>
      <Input
        id={id}
        type={type}
        required={required}
        autoComplete={autoComplete}
        className={embedded ? dialogControlClassName : undefined}
        {...register(name)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function RequiredMark() {
  return (
    <span
      aria-hidden="true"
      className="ml-1 text-sm font-bold text-[#D86E3B]"
    >
      *
    </span>
  );
}
