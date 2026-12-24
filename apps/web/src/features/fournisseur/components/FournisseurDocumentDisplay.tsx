"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FOURNISSEUR_DOCUMENT_TYPE_LABELS,
  type FournisseurDocument,
} from "@/features/fournisseur/types";

export function FournisseurDocumentDisplay({
  document,
  inDialog,
  canManage,
  isConfirmingDelete,
  isDeletePending,
  isDeleteError,
  onEdit,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: {
  document: FournisseurDocument;
  inDialog: boolean;
  canManage: boolean;
  isConfirmingDelete: boolean;
  isDeletePending: boolean;
  isDeleteError: boolean;
  onEdit: () => void;
  onRequestDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p
          className={`text-sm font-medium ${
            inDialog ? "text-[#252823]" : "text-stone-900"
          }`}
        >
          {document.type === "AUTRE"
            ? (document.customType ?? "Autre")
            : FOURNISSEUR_DOCUMENT_TYPE_LABELS[document.type]}
        </p>
        <p
          className={`text-xs ${inDialog ? "text-[#74766E]" : "text-stone-500"}`}
        >
          {document.fileName} ·{" "}
          {new Date(document.uploadedAt).toLocaleDateString("fr-FR")}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <a
          href={document.downloadUrl}
          target="_blank"
          rel="noreferrer"
          className={`text-sm font-medium underline-offset-4 hover:underline ${
            inDialog ? "text-[#D86E3B]" : "text-orange-700"
          }`}
        >
          Consulter
        </a>
        {canManage && (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onEdit}
              aria-label={`Modifier ${document.fileName}`}
            >
              <Pencil aria-hidden="true" className="size-4" />
              Modifier
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onRequestDelete}
              aria-label={`Supprimer ${document.fileName}`}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Supprimer
            </Button>
          </>
        )}
      </div>
      {isConfirmingDelete && canManage && (
        <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3">
          <p className="text-sm text-destructive">
            Supprimer ce document définitivement ?
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onConfirmDelete}
              disabled={isDeletePending}
            >
              {isDeletePending ? "Suppression…" : "Confirmer"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onCancelDelete}
            >
              Annuler
            </Button>
          </div>
          {isDeleteError && (
            <p role="alert" className="w-full text-sm text-destructive">
              Impossible de supprimer ce document. Réessayez.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
