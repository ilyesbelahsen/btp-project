"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import {
  CreateOuvrierSchema,
  type CreateOuvrierFormData,
  type CreateOuvrierFormInput,
} from "@/features/ouvriers/schemas";
import { useCreateOuvrier } from "@/features/ouvriers/hooks/useOuvriers";
import type { CreatedOuvrier } from "@/features/ouvriers/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TempPasswordBanner } from "@/features/ouvriers/components/TempPasswordBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { PlanCapacityNotice } from "@/features/company/components/PlanCapacityNotice";

const dialogControlClassName =
  "h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]";

type ApiError = {
  response?: { data?: { message?: string } };
};

export function CreateOuvrierPage({
  inDialog = false,
  onClose,
}: {
  inDialog?: boolean;
  onClose?: () => void;
}) {
  const router = useRouter();
  const mutation = useCreateOuvrier();
  const plan = useCompanyPlan();
  const [createdOuvrier, setCreatedOuvrier] = useState<CreatedOuvrier | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateOuvrierFormInput, unknown, CreateOuvrierFormData>({
    resolver: zodResolver(CreateOuvrierSchema),
  });
  const workerLimit = plan.data?.limits.workers;
  const canCreateWorker =
    plan.data !== undefined &&
    (workerLimit === null ||
      (typeof workerLimit === "number" &&
        plan.data.usage.workers < workerLimit));

  function closeForm() {
    if (onClose) {
      onClose();
      return;
    }
    router.push("/dashboard/ouvriers");
  }

  function onSubmit(formData: CreateOuvrierFormData) {
    mutation.mutate(
      {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        tauxHoraire: formData.tauxHoraire,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        numeroCv: formData.numeroCv || undefined,
        mutuelle: formData.mutuelle || undefined,
        contactUrgence: formData.contactUrgence || undefined,
      },
      {
        onSuccess: (ouvrier) => setCreatedOuvrier(ouvrier),
        onError: (err: unknown) => {
          const apiError = err as ApiError;
          console.error(apiError.response?.data?.message);
        },
      },
    );
  }

  if (createdOuvrier) {
    if (inDialog) {
      return (
        <TempPasswordBanner
          ouvrier={createdOuvrier}
          onContinue={closeForm}
          inDialog
        />
      );
    }
    return (
      <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mx-auto max-w-lg">
          <TempPasswordBanner ouvrier={createdOuvrier} onContinue={closeForm} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        inDialog
          ? "w-full"
          : "min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8"
      }
    >
      <div className={inDialog ? "w-full" : "mx-auto max-w-4xl"}>
        {!inDialog && (
          <div className="mb-7">
            <PageHeader
              eyebrow="Gestion de l'équipe"
              title="Nouvel ouvrier"
              description="Informations administratives et contrat"
              leading={
                <Link href="/dashboard/ouvriers">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-stone-500 hover:bg-orange-50 hover:text-orange-800"
                    aria-label="Retour aux ouvriers"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </Link>
              }
            />
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className={
            inDialog
              ? "space-y-7"
              : "space-y-7 rounded-lg border border-stone-200 bg-white p-5 shadow-sm sm:p-7"
          }
        >
          {plan.isError && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              Impossible de charger votre forfait. La création est
              temporairement indisponible.
            </p>
          )}
          {plan.data && (
            <PlanCapacityNotice plan={plan.data} resource="workers" />
          )}
          {mutation.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
              {(mutation.error as ApiError)?.response?.data?.message ??
                "Une erreur est survenue."}
            </div>
          )}

          {/* Identité */}
          <fieldset className="space-y-4">
            <legend
              className={
                inDialog
                  ? "border-b border-[#DEDED6] pb-2 text-sm font-semibold text-[#252823]"
                  : "border-b border-stone-200 pb-2 text-sm font-semibold text-stone-900"
              }
            >
              Identité
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  className={inDialog ? dialogControlClassName : undefined}
                  {...register("firstName")}
                />
                {errors.firstName && (
                  <p className="text-xs text-destructive">
                    {errors.firstName.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  className={inDialog ? dialogControlClassName : undefined}
                  {...register("lastName")}
                />
                {errors.lastName && (
                  <p className="text-xs text-destructive">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email (identifiant de connexion) *</Label>
              <Input
                id="email"
                type="email"
                placeholder="prenom.nom@exemple.fr"
                className={inDialog ? dialogControlClassName : undefined}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Adresse</Label>
              <Input
                id="address"
                placeholder="12 rue des Chênes, 75001 Paris"
                className={inDialog ? dialogControlClassName : undefined}
                {...register("address")}
              />
            </div>
          </fieldset>

          {/* Contact */}
          <fieldset className="space-y-4">
            <legend
              className={
                inDialog
                  ? "border-b border-[#DEDED6] pb-2 text-sm font-semibold text-[#252823]"
                  : "border-b border-stone-200 pb-2 text-sm font-semibold text-stone-900"
              }
            >
              Contact
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="06 00 00 00 00"
                  className={inDialog ? dialogControlClassName : undefined}
                  {...register("phone")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contactUrgence">Contact d&apos;urgence</Label>
                <Input
                  id="contactUrgence"
                  placeholder="Marie Dupont — 06 99 99 99 99"
                  className={inDialog ? dialogControlClassName : undefined}
                  {...register("contactUrgence")}
                />
              </div>
            </div>
          </fieldset>

          {/* Administratif */}
          <fieldset className="space-y-4">
            <legend
              className={
                inDialog
                  ? "border-b border-[#DEDED6] pb-2 text-sm font-semibold text-[#252823]"
                  : "border-b border-stone-200 pb-2 text-sm font-semibold text-stone-900"
              }
            >
              Administratif
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="numeroCv">N° carte vitale</Label>
                <Input
                  id="numeroCv"
                  placeholder="1 80 01 75 …"
                  className={inDialog ? dialogControlClassName : undefined}
                  {...register("numeroCv")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mutuelle">Mutuelle</Label>
                <Input
                  id="mutuelle"
                  placeholder="Nom de la mutuelle"
                  className={inDialog ? dialogControlClassName : undefined}
                  {...register("mutuelle")}
                />
              </div>
            </div>
          </fieldset>

          {/* Rémunération */}
          <fieldset className="space-y-4">
            <legend
              className={
                inDialog
                  ? "border-b border-[#DEDED6] pb-2 text-sm font-semibold text-[#252823]"
                  : "border-b border-stone-200 pb-2 text-sm font-semibold text-stone-900"
              }
            >
              Rémunération
            </legend>

            <div className="max-w-xs space-y-1.5">
              <Label htmlFor="tauxHoraire">Taux horaire brut (€/h) *</Label>
              <Input
                id="tauxHoraire"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="15.50"
                className={inDialog ? dialogControlClassName : undefined}
                {...register("tauxHoraire")}
              />
              {errors.tauxHoraire && (
                <p className="text-xs text-destructive">
                  {errors.tauxHoraire.message}
                </p>
              )}
              <p
                className={
                  inDialog ? "text-xs text-[#74766E]" : "text-xs text-stone-500"
                }
              >
                Utilisé pour le calcul du coût main d&apos;œuvre sur les
                chantiers
              </p>
            </div>
          </fieldset>

          <div
            className={
              inDialog
                ? "flex flex-col-reverse justify-end gap-3 border-t border-[#DEDED6] pt-5 sm:flex-row"
                : "flex flex-col-reverse justify-end gap-3 border-t border-stone-200 pt-5 sm:flex-row"
            }
          >
            <Button type="button" variant="outline" onClick={closeForm}>
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending || !canCreateWorker}
            >
              {mutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Créer la fiche
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
