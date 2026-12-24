"use client";

import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UpdateFournisseurDocumentFormData } from "@/features/fournisseur/document-schemas";
import { formControlClassName } from "@/lib/form-styles";

export function FournisseurDocumentEditForm({
  documentId,
  inDialog,
  fileInputKey,
  selectedType,
  isPending,
  isError,
  register,
  setValue,
  errors,
  onSubmit,
  onCancel,
}: {
  documentId: string;
  inDialog: boolean;
  fileInputKey: number;
  selectedType: string;
  isPending: boolean;
  isError: boolean;
  register: UseFormRegister<UpdateFournisseurDocumentFormData>;
  setValue: UseFormSetValue<UpdateFournisseurDocumentFormData>;
  errors: FieldErrors<UpdateFournisseurDocumentFormData>;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1">
        <Label htmlFor={`document-type-${documentId}`}>Type de document *</Label>
        <select
          id={`document-type-${documentId}`}
          className={
            inDialog
              ? formControlClassName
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
          <Label htmlFor={`document-custom-type-${documentId}`}>
            Précisez le type *
          </Label>
          <Input
            id={`document-custom-type-${documentId}`}
            maxLength={100}
            className={inDialog ? formControlClassName : undefined}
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
        <Label htmlFor={`document-file-${documentId}`}>
          Remplacer le fichier (facultatif, PDF/JPG/PNG, 10 Mo max)
        </Label>
        <input
          key={fileInputKey}
          id={`document-file-${documentId}`}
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
        <Button type="submit" size="sm" disabled={isPending}>
          <Save aria-hidden="true" className="size-4" />
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>
          <X aria-hidden="true" className="size-4" />
          Annuler
        </Button>
      </div>
      {isError && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          Impossible de modifier ce document. Vérifiez le format du fichier et
          la configuration du stockage.
        </p>
      )}
    </form>
  );
}
