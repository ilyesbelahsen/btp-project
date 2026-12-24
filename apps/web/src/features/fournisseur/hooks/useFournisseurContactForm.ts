import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useDeleteFournisseur,
  useUpdateFournisseur,
} from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateFournisseurSchema,
  type CreateFournisseurFormData,
  type CreateFournisseurFormInput,
} from "@/features/fournisseur/schemas";
import {
  emptyContactForm,
  getContactFormValues,
  toFournisseurDto,
} from "@/features/fournisseur/contact-form.utils";
import type { Fournisseur } from "@/features/fournisseur/types";

export function useFournisseurContactForm(
  fournisseur: Fournisseur,
  onDeleted?: () => void,
) {
  const router = useRouter();
  const updateMutation = useUpdateFournisseur(fournisseur.id);
  const deleteMutation = useDeleteFournisseur(fournisseur.id);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const form = useForm<CreateFournisseurFormInput, unknown, CreateFournisseurFormData>({
    resolver: zodResolver(CreateFournisseurSchema),
    defaultValues: emptyContactForm(),
  });

  function startEditing() {
    updateMutation.reset();
    setIsConfirmingDelete(false);
    form.reset(getContactFormValues(fournisseur));
    setIsEditing(true);
  }

  function cancelEditing() {
    updateMutation.reset();
    setIsEditing(false);
  }

  function submitContact(values: CreateFournisseurFormData) {
    updateMutation.mutate(toFournisseurDto(values), {
      onSuccess: () => setIsEditing(false),
    });
  }

  function confirmDelete() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        if (onDeleted) onDeleted();
        else router.replace("/dashboard/contacts");
      },
    });
  }

  function startDeleteConfirmation() {
    deleteMutation.reset();
    setIsConfirmingDelete(true);
  }

  function cancelDeleteConfirmation() {
    deleteMutation.reset();
    setIsConfirmingDelete(false);
  }

  return {
    form,
    isEditing,
    isConfirmingDelete,
    updateMutation,
    deleteMutation,
    startEditing,
    cancelEditing,
    submitContact,
    confirmDelete,
    startDeleteConfirmation,
    cancelDeleteConfirmation,
  };
}
