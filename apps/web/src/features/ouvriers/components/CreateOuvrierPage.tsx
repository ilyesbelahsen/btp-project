"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { PlanCapacityNotice } from "@/features/company/components/PlanCapacityNotice";
import { CreateOuvrierAdministrativeFields } from "@/features/ouvriers/components/CreateOuvrierAdministrativeFields";
import { CreateOuvrierContactFields } from "@/features/ouvriers/components/CreateOuvrierContactFields";
import { CreateOuvrierIdentityFields } from "@/features/ouvriers/components/CreateOuvrierIdentityFields";
import { CreateOuvrierPayFields } from "@/features/ouvriers/components/CreateOuvrierPayFields";
import { TempPasswordBanner } from "@/features/ouvriers/components/TempPasswordBanner";
import { useCreateOuvrierForm } from "@/features/ouvriers/hooks/useCreateOuvrierForm";
import { getApiErrorMessage } from "@/lib/api-error";

export function CreateOuvrierPage({
  inDialog = false,
  onClose,
}: {
  inDialog?: boolean;
  onClose?: () => void;
}) {
  const {
    register,
    handleSubmit,
    errors,
    mutation,
    plan,
    createdOuvrier,
    canCreateWorker,
    closeForm,
    onSubmit,
  } = useCreateOuvrierForm(onClose);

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

  const pageClassName = inDialog
    ? "w-full"
    : "min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8";
  const contentClassName = inDialog ? "w-full" : "mx-auto max-w-4xl";

  return (
    <div className={pageClassName}>
      <div className={contentClassName}>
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
              {getApiErrorMessage(mutation.error, "Une erreur est survenue.")}
            </div>
          )}
          <CreateOuvrierIdentityFields
            register={register}
            errors={errors}
            inDialog={inDialog}
          />
          <CreateOuvrierContactFields
            register={register}
            errors={errors}
            inDialog={inDialog}
          />
          <CreateOuvrierAdministrativeFields
            register={register}
            errors={errors}
            inDialog={inDialog}
          />
          <CreateOuvrierPayFields
            register={register}
            errors={errors}
            inDialog={inDialog}
          />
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