"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useCreateFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateFournisseurSchema,
  type CreateFournisseurFormData,
  type CreateFournisseurFormInput,
} from "@/features/fournisseur/schemas";

export function useCreateFournisseurForm(onCreated?: () => void) {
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

  return {
    errors,
    handleSubmit: handleSubmit(submit),
    mutation,
    register,
    type,
  };
}
