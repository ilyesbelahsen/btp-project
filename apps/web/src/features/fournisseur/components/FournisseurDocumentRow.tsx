"use client";

import type { FournisseurDocument } from "@/features/fournisseur/types";
import { FournisseurDocumentDisplay } from "@/features/fournisseur/components/FournisseurDocumentDisplay";
import { FournisseurDocumentEditForm } from "@/features/fournisseur/components/FournisseurDocumentEditForm";
import { useFournisseurDocumentRow } from "@/features/fournisseur/hooks/useFournisseurDocumentRow";

export function FournisseurDocumentRow({
  document,
  fournisseurId,
  canManage,
  inDialog = false,
}: {
  document: FournisseurDocument;
  fournisseurId: string;
  canManage: boolean;
  inDialog?: boolean;
}) {
  const row = useFournisseurDocumentRow(document, fournisseurId);

  return (
    <li className="py-3">
      {row.isEditing ? (
        <FournisseurDocumentEditForm
          documentId={document.id}
          inDialog={inDialog}
          fileInputKey={row.fileInputKey}
          selectedType={row.selectedType}
          isPending={row.updateMutation.isPending}
          isError={row.updateMutation.isError}
          register={row.register}
          setValue={row.setValue}
          errors={row.errors}
          onSubmit={row.handleSubmit}
          onCancel={row.cancelEditing}
        />
      ) : (
        <FournisseurDocumentDisplay
          document={document}
          inDialog={inDialog}
          canManage={canManage}
          isConfirmingDelete={row.isConfirmingDelete}
          isDeletePending={row.deleteMutation.isPending}
          isDeleteError={row.deleteMutation.isError}
          onEdit={row.startEditing}
          onRequestDelete={() => row.setConfirmingDelete(true)}
          onConfirmDelete={row.confirmDelete}
          onCancelDelete={() => {
            row.deleteMutation.reset();
            row.setConfirmingDelete(false);
          }}
        />
      )}
    </li>
  );
}
