import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { useCreateOuvrier } from "@/features/ouvriers/hooks/useOuvriers";
import {
  CreateOuvrierSchema,
  type CreateOuvrierFormData,
  type CreateOuvrierFormInput,
} from "@/features/ouvriers/schemas";
import type { CreatedOuvrier } from "@/features/ouvriers/types";

type ApiError = {
  response?: { data?: { message?: string } };
};

export function useCreateOuvrierForm(onClose?: () => void) {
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

  const closeForm = () => {
    if (onClose) {
      onClose();
      return;
    }
    router.push("/dashboard/ouvriers");
  };

  const onSubmit = (formData: CreateOuvrierFormData) => {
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
        onSuccess: setCreatedOuvrier,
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
    mutation,
    plan,
    createdOuvrier,
    canCreateWorker,
    closeForm,
    onSubmit,
  };
}
