import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import type {
  FieldErrors,
  SubmitHandler,
  UseFormHandleSubmit,
  UseFormRegister,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import type { CreateChantierFormData } from "@/features/chantier/schemas";
import { EditChantierBudgetFields } from "@/features/chantier/components/EditChantierBudgetFields";
import { EditChantierGuaranteeFields } from "@/features/chantier/components/EditChantierGuaranteeFields";
import { EditChantierIdentityFields } from "@/features/chantier/components/EditChantierIdentityFields";
import { EditChantierPlanningFields } from "@/features/chantier/components/EditChantierPlanningFields";

type EditChantierFormProps = {
  chantierName: string;
  register: UseFormRegister<CreateChantierFormData>;
  errors: FieldErrors<CreateChantierFormData>;
  handleSubmit: UseFormHandleSubmit<CreateChantierFormData>;
  onSubmit: SubmitHandler<CreateChantierFormData>;
  onCancel: () => void;
  mutationPending: boolean;
  mutationError: boolean;
  budgetTotal: number;
  estimatedMargin: number;
  guaranteeActive: boolean;
  guaranteeRate: number;
  sellingPrice: number;
};

export function EditChantierForm({
  chantierName,
  register,
  errors,
  handleSubmit,
  onSubmit,
  onCancel,
  mutationPending,
  mutationError,
  budgetTotal,
  estimatedMargin,
  guaranteeActive,
  guaranteeRate,
  sellingPrice,
}: EditChantierFormProps) {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="mb-6">
        <PageHeader
          eyebrow="Gestion du chantier"
          title="Modifier le chantier"
          description={chantierName}
          leading={
            <Link href="/dashboard/chantiers">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Retour aux chantiers"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
          }
        />
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {mutationError && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            Une erreur est survenue. Vérifiez les informations saisies.
          </div>
        )}
        <EditChantierIdentityFields register={register} errors={errors} />
        <EditChantierBudgetFields register={register} errors={errors} />
        <EditChantierGuaranteeFields
          register={register}
          errors={errors}
          budgetTotal={budgetTotal}
          estimatedMargin={estimatedMargin}
          guaranteeActive={guaranteeActive}
          guaranteeRate={guaranteeRate}
          sellingPrice={sellingPrice}
        />
        <EditChantierPlanningFields register={register} errors={errors} />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button type="submit" disabled={mutationPending}>
            {mutationPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Enregistrer les modifications
          </Button>
        </div>
      </form>
    </div>
  );
}
