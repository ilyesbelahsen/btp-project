"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  useDeleteFournisseurDocument,
  useUpdateFournisseurDocument,
} from "@/features/fournisseur/hooks/useFournisseurs";
import {
  UpdateFournisseurDocumentSchema,
  type UpdateFournisseurDocumentFormData,
} from "@/features/fournisseur/document-schemas";
import type { FournisseurDocument } from "@/features/fournisseur/types";

export function useFournisseurDocumentRow(
  document: FournisseurDocument,
  fournisseurId: string,
) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const updateMutation = useUpdateFournisseurDocument(fournisseurId);
  const deleteMutation = useDeleteFournisseurDocument(fournisseurId);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<UpdateFournisseurDocumentFormData>({
    resolver: zodResolver(UpdateFournisseurDocumentSchema),
    defaultValues: {
      type: document.type,
      customType: document.customType ?? "",
    },
  });
  const selectedType = useWatch({ control, name: "type" });

  function startEditing() {
    updateMutation.reset();
    deleteMutation.reset();
    reset({ type: document.type, customType: document.customType ?? "" });
    setIsConfirmingDelete(false);
    setIsEditing(true);
  }

  function cancelEditing() {
    updateMutation.reset();
    setIsEditing(false);
  }

  function submit(values: UpdateFournisseurDocumentFormData) {
    updateMutation.mutate(
      {
        documentId: document.id,
        dto: {
          type: values.type,
          customType: values.type === "AUTRE" ? values.customType : undefined,
          file: values.file,
        },
      },
      {
        onSuccess: () => {
          setIsEditing(false);
          setFileInputKey((key) => key + 1);
        },
      },
    );
  }

  function confirmDelete() {
    deleteMutation.mutate(document.id, {
      onSuccess: () => setIsConfirmingDelete(false),
    });
  }

  return {
    cancelEditing,
    confirmDelete,
    deleteMutation,
    errors,
    fileInputKey,
    handleSubmit: handleSubmit(submit),
    isConfirmingDelete,
    isEditing,
    register,
    selectedType,
    setConfirmingDelete: setIsConfirmingDelete,
    setValue,
    startEditing,
    updateMutation,
  };
}
