"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { useCreateChantierImport } from "@/features/chantier/hooks/useCreateChantierImport";
import { useCreateChantier } from "@/features/chantier/hooks/useChantiers";
import {
  CreateChantierSchema,
  type CreateChantierFormData,
} from "@/features/chantier/schemas";
import type { CreateChantierDto } from "@/features/chantier/types";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";

export function useCreateChantierForm({
  onCreated,
  onCancel,
}: {
  onCreated?: () => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const mutation = useCreateChantier();
  const plan = useCompanyPlan();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateChantierFormData>({
    resolver: zodResolver(CreateChantierSchema),
    defaultValues: {
      zoneCategorie: 1,
      retenueGarantieActive: false,
      tauxRetenueGarantie: 0,
    },
  });
  const imported = useCreateChantierImport(setValue);
  const budgetMainOeuvre = useWatch({ control, name: "budgetMainOeuvre" });
  const budgetMateriaux = useWatch({ control, name: "budgetMateriaux" });
  const coefficient = useWatch({ control, name: "coefficient" });
  const sellingPrice = useWatch({ control, name: "prixVenteHT" });
  const guaranteeActive = useWatch({
    control,
    name: "retenueGarantieActive",
  });
  const guaranteeRate = useWatch({ control, name: "tauxRetenueGarantie" });
  const estimatedBudget =
    (Number(budgetMainOeuvre) || 0) + (Number(budgetMateriaux) || 0);
  const estimatedMargin =
    (Number(sellingPrice) || 0) -
    estimatedBudget * (Number(coefficient) || 0);

  function finishCreation() {
    if (onCreated) onCreated();
    else router.push("/dashboard/chantiers");
  }

  function cancelCreation() {
    if (onCancel) onCancel();
    else router.push("/dashboard/chantiers");
  }

  async function submit(data: CreateChantierFormData) {
    const chantier: CreateChantierDto = {
      ...data,
      budgetMainOeuvre: Number(data.budgetMainOeuvre),
      budgetMateriaux: Number(data.budgetMateriaux),
      coefficient: Number(data.coefficient),
      retenueGarantieActive: data.retenueGarantieActive,
      tauxRetenueGarantie: data.retenueGarantieActive
        ? Number(data.tauxRetenueGarantie)
        : 0,
      zoneCategorie: Number(data.zoneCategorie),
      endDate: data.endDate || undefined,
    };

    if (imported.importId) {
      const tasks = imported.prepareTasks();
      if (!tasks) return;
      try {
        await imported.confirmImport.mutateAsync({
          importId: imported.importId,
          confirmation: { chantier, taches: tasks },
        });
        imported.onConfirmed();
        finishCreation();
      } catch {
        return;
      }
      return;
    }

    mutation.mutate(chantier, { onSuccess: finishCreation });
  }

  const activeChantierLimit = plan.data?.limits.activeChantiers;
  const canCreateChantier =
    plan.data !== undefined &&
    (activeChantierLimit === null ||
      (typeof activeChantierLimit === "number" &&
        plan.data.usage.activeChantiers < activeChantierLimit));

  return {
    canCreateChantier,
    cancelCreation,
    errors,
    estimatedBudget,
    estimatedMargin,
    formSubmit: handleSubmit(submit),
    guaranteeActive,
    guaranteeRate,
    imported,
    isPending:
      isSubmitting || mutation.isPending || imported.confirmImport.isPending,
    mutation,
    plan,
    register,
    sellingPrice,
    setValue,
  };
}
