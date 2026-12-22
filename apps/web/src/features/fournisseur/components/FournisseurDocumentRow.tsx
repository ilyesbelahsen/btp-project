"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useDeleteFournisseurDocument,
  useUpdateFournisseurDocument,
} from "@/features/fournisseur/hooks/useFournisseurs";
import {
  UpdateFournisseurDocumentSchema,
  type UpdateFournisseurDocumentFormData,
} from "@/features/fournisseur/schemas";
import {
  FOURNISSEUR_DOCUMENT_TYPE_LABELS,
  type FournisseurDocument,
} from "@/features/fournisseur/types";

const dialogControlClassName =
  "h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]";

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

  return (
    <li className="py-3">
      {isEditing ? (
        <form
          onSubmit={handleSubmit(submit)}
          className="grid gap-3 sm:grid-cols-2"
        >
          <div className="flex flex-col gap-1">
            <Label htmlFor={`document-type-${document.id}`}>
              Type de document *
            </Label>
            <select
              id={`document-type-${document.id}`}
              className={
                inDialog
                  ? dialogControlClassName
                  : "h-10 rounded-md border border-stone-300 bg-white px-3 text-sm"
              }
              {...register("type")}
            >
              <option value="URSSAF">Attestation URSSAF</option>
              <option value="ASSURANCE_CIVILE">
                Assurance responsabilité civile
              </option>
              <option value="AUTRE">Autre</option>
            </select>
          </div>
          {selectedType === "AUTRE" && (
            <div className="flex flex-col gap-1">
              <Label htmlFor={`document-custom-type-${document.id}`}>
                Précisez le type *
              </Label>
              <Input
                id={`document-custom-type-${document.id}`}
                maxLength={100}
                className={inDialog ? dialogControlClassName : undefined}
                {...register("customType")}
              />
              {errors.customType && (
                <p className="text-xs text-destructive">
                  {errors.customType.message}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-col gap-1 sm:col-span-2">
            <Label htmlFor={`document-file-${document.id}`}>
              Remplacer le fichier (facultatif, PDF/JPG/PNG, 10 Mo max)
            </Label>
            <input
              key={fileInputKey}
              id={`document-file-${document.id}`}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className={`h-10 w-full rounded-[4px] border px-3 py-1 text-sm file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium ${
                inDialog
                  ? "border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-2 focus-visible:ring-[#D86E3B]"
                  : "rounded-md border-stone-300 bg-white"
              }`}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) setValue("file", file, { shouldValidate: true });
              }}
            />
            {errors.file && (
              <p className="text-xs text-destructive">{errors.file.message}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit" size="sm" disabled={updateMutation.isPending}>
              <Save aria-hidden="true" className="size-4" />
              {updateMutation.isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={cancelEditing}
            >
              <X aria-hidden="true" className="size-4" />
              Annuler
            </Button>
          </div>
          {updateMutation.isError && (
            <p role="alert" className="text-sm text-destructive sm:col-span-2">
              Impossible de modifier ce document. Vérifiez le format du fichier
              et la configuration du stockage.
            </p>
          )}
        </form>
      ) : (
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
              className={`text-xs ${
                inDialog ? "text-[#74766E]" : "text-stone-500"
              }`}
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
                  onClick={startEditing}
                  aria-label={`Modifier ${document.fileName}`}
                >
                  <Pencil aria-hidden="true" className="size-4" />
                  Modifier
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => setIsConfirmingDelete(true)}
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
                  onClick={confirmDelete}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Suppression…" : "Confirmer"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    deleteMutation.reset();
                    setIsConfirmingDelete(false);
                  }}
                >
                  Annuler
                </Button>
              </div>
              {deleteMutation.isError && (
                <p role="alert" className="w-full text-sm text-destructive">
                  Impossible de supprimer ce document. Réessayez.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}
