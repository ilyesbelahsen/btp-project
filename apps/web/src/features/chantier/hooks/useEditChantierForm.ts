import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { useUpdateChantier } from "@/features/chantier/hooks/useChantiers";
import {
  CreateChantierSchema,
  type CreateChantierFormData,
} from "@/features/chantier/schemas";
import type { Chantier } from "@/features/chantier/types";

type ApiError = {
  response?: { data?: { message?: string } };
};

function toDateInput(isoString: string | null): string {
  if (!isoString) return "";
  return isoString.split("T")[0];
}

export function useEditChantierForm(
  chantierId: string,
  chantier: Chantier | undefined,
) {
  const router = useRouter();
  const mutation = useUpdateChantier();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateChantierFormData>({
    resolver: zodResolver(CreateChantierSchema),
    values: chantier
      ? {
          name: chantier.name,
          address: chantier.address,
          client: chantier.client ?? "",
          budgetMainOeuvre: chantier.budgetMainOeuvre ?? 0,
          budgetMateriaux: chantier.budgetMateriaux ?? 0,
          coefficient: chantier.coefficient,
          prixVenteHT: chantier.prixVenteHT,
          retenueGarantieActive: chantier.retenueGarantieActive,
          tauxRetenueGarantie: chantier.tauxRetenueGarantie,
          zoneCategorie: chantier.zoneCategorie ?? 1,
          startDate: toDateInput(chantier.startDate),
          endDate: toDateInput(chantier.endDate) || undefined,
        }
      : undefined,
  });
  const budgetMainOeuvre = useWatch({ control, name: "budgetMainOeuvre" });
  const budgetMateriaux = useWatch({ control, name: "budgetMateriaux" });
  const coefficient = useWatch({ control, name: "coefficient" });
  const prixVenteHT = useWatch({ control, name: "prixVenteHT" });
  const garantieActive = useWatch({
    control,
    name: "retenueGarantieActive",
  });
  const garantieRate = useWatch({ control, name: "tauxRetenueGarantie" });
  const budgetTotal =
    (Number(budgetMainOeuvre) || 0) + (Number(budgetMateriaux) || 0);
  const estimatedMargin =
    (Number(prixVenteHT) || 0) -
    budgetTotal * (Number(coefficient) || 0);
  const onCancel = () => router.push("/dashboard/chantiers");

  const onSubmit = (data: CreateChantierFormData) => {
    mutation.mutate(
      {
        id: chantierId,
        dto: {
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
        },
      },
      {
        onSuccess: onCancel,
        onError: (error: unknown) => {
          const apiError = error as ApiError;
          console.error(apiError.response?.data?.message);
        },
      },
    );
  };

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    onCancel,
    mutation,
    budgetTotal,
    estimatedMargin,
    guaranteeActive: garantieActive,
    guaranteeRate: Number(garantieRate) || 0,
    sellingPrice: Number(prixVenteHT) || 0,
  };
}
