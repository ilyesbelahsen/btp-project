"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUploadFournisseurDocument } from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateFournisseurDocumentSchema,
  type CreateFournisseurDocumentFormData,
} from "@/features/fournisseur/document-schemas";
import { formControlClassName } from "@/lib/form-styles";

export function FournisseurDocumentUploadForm({
  fournisseurId,
  inDialog,
}: {
  fournisseurId: string;
  inDialog: boolean;
}) {
  const uploadMutation = useUploadFournisseurDocument(fournisseurId);
  const [fileInputKey, setFileInputKey] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<CreateFournisseurDocumentFormData>({
    resolver: zodResolver(CreateFournisseurDocumentSchema),
    defaultValues: { type: "URSSAF", customType: "" },
  });
  const selectedDocumentType = useWatch({ control, name: "type" });

  function submitDocument(values: CreateFournisseurDocumentFormData) {
    uploadMutation.mutate(values, {
      onSuccess: () => {
        reset({ type: values.type, customType: "" });
        setFileInputKey((key) => key + 1);
      },
    });
  }

  return (
    <form
      onSubmit={handleSubmit(submitDocument)}
      className="mt-5 grid gap-4 sm:grid-cols-2 sm:items-end"
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor="document-type">Type de document *</Label>
        <select
          id="document-type"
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
      {selectedDocumentType === "AUTRE" && (
        <div className="flex flex-col gap-1">
          <Label htmlFor="document-custom-type">Type de document *</Label>
          <Input
            id="document-custom-type"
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
      <div className="flex flex-col gap-1">
        <Label htmlFor="document-file">
          Fichier (PDF, JPG ou PNG, 10 Mo max) *
        </Label>
        <input
          key={fileInputKey}
          id="document-file"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className={`h-10 w-full rounded-[4px] border px-3 py-1 text-sm file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium ${
            inDialog
              ? "border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-2 focus-visible:ring-[#D86E3B]"
              : "rounded-md border-stone-300 bg-white"
          }`}
          onChange={(event) => {
            const selectedFile = event.currentTarget.files?.[0];
            if (selectedFile) {
              setValue("file", selectedFile, { shouldValidate: true });
            }
          }}
        />
        {errors.file && (
          <p className="text-xs text-destructive">{errors.file.message}</p>
        )}
      </div>
      <Button
        type="submit"
        disabled={uploadMutation.isPending}
        className="sm:col-span-2 sm:justify-self-start"
      >
        <FileUp aria-hidden="true" className="size-4" />
        {uploadMutation.isPending ? "Envoi…" : "Ajouter le document"}
      </Button>
      {uploadMutation.isError && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          Impossible d’ajouter ce document. Vérifiez le format et la
          configuration du stockage.
        </p>
      )}
      {uploadMutation.isSuccess && (
        <p role="status" className="text-sm text-green-700 sm:col-span-2">
          Document ajouté.
        </p>
      )}
    </form>
  );
}
