"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";
import { useUploadFournisseurDocument } from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateFournisseurDocumentSchema,
  type CreateFournisseurDocumentFormData,
} from "@/features/fournisseur/schemas";
import {
  FOURNISSEUR_DOCUMENT_TYPE_LABELS,
  FOURNISSEUR_TYPE_LABELS,
} from "@/features/fournisseur/types";

export function FournisseurDetailPage({
  id,
  inDialog = false,
}: {
  id: string;
  inDialog?: boolean;
}) {
  const { data: fournisseur, isLoading, isError } = useFournisseur(id);
  const uploadMutation = useUploadFournisseurDocument(id);
  const [fileInputKey, setFileInputKey] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CreateFournisseurDocumentFormData>({
    resolver: zodResolver(CreateFournisseurDocumentSchema),
    defaultValues: { type: "URSSAF" },
  });

  async function submitDocument(values: CreateFournisseurDocumentFormData) {
    await uploadMutation.mutateAsync(values);
    reset({ type: values.type });
    setFileInputKey((key) => key + 1);
  }

  if (isLoading) {
    return (
      <p className="m-6 rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-500">
        Chargement du fournisseur…
      </p>
    );
  }
  if (isError || !fournisseur) {
    return (
      <p className="m-6 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Impossible de charger ce fournisseur.
      </p>
    );
  }

  return (
    <div
      className={
        inDialog
          ? "space-y-6"
          : "min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8"
      }
    >
      <div className={inDialog ? "space-y-6" : "mx-auto max-w-3xl space-y-6"}>
        {!inDialog && (
          <header className="flex items-center gap-3 border-b border-stone-200 pb-5">
            <Link href="/dashboard/contacts" aria-label="Retour aux contacts">
              <Button variant="ghost" size="icon">
                <ArrowLeft aria-hidden="true" className="size-4" />
              </Button>
            </Link>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">
                Contacts fournisseurs
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-stone-950">
                {fournisseur.name}
              </h1>
            </div>
          </header>
        )}
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-stone-900">
            Coordonnées du contact
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-stone-500">
                {fournisseur.type === "MATERIAUX" ? "Société" : "Sous-traitant"}
              </dt>
              <dd className="mt-1 text-sm font-medium text-stone-900">
                {fournisseur.type === "MATERIAUX"
                  ? (fournisseur.companyName ?? fournisseur.name)
                  : [fournisseur.lastName, fournisseur.firstName]
                      .filter(Boolean)
                      .join(" ") || fournisseur.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Type</dt>
              <dd className="mt-1 text-sm font-medium text-stone-900">
                {FOURNISSEUR_TYPE_LABELS[fournisseur.type]}
              </dd>
            </div>
            {fournisseur.type === "MATERIAUX" ? (
              <>
                <ContactDetail
                  label="Prénom du commercial"
                  value={fournisseur.commercialFirstName}
                />
                <ContactDetail
                  label="Nom du commercial"
                  value={fournisseur.commercialLastName}
                />
                <ContactDetail
                  label="Téléphone du commercial"
                  value={fournisseur.commercialPhone}
                />
                <ContactDetail
                  label="Adresse mail du commercial"
                  value={fournisseur.commercialEmail}
                />
                <ContactDetail label="Fonction" value={fournisseur.fonction} />
              </>
            ) : (
              <>
                <ContactDetail label="Fonction" value={fournisseur.fonction} />
                <ContactDetail label="Téléphone" value={fournisseur.phone} />
                <ContactDetail label="Adresse mail" value={fournisseur.email} />
              </>
            )}
          </dl>
        </section>
        {fournisseur.type === "SOUS_TRAITANCE" && (
          <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-orange-50 p-2 text-orange-700">
                <FileUp aria-hidden="true" className="size-5" />
              </div>
              <div>
                <h2 className="font-semibold text-stone-900">
                  Documents administratifs
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  Ajoutez les justificatifs URSSAF et d’assurance responsabilité
                  civile.
                </p>
              </div>
            </div>
            <form
              onSubmit={handleSubmit(submitDocument)}
              className="mt-5 grid gap-4 sm:grid-cols-2 sm:items-end"
            >
              <div className="flex flex-col gap-1">
                <Label htmlFor="document-type">Type de document *</Label>
                <select
                  id="document-type"
                  className="h-10 rounded-md border border-stone-300 bg-white px-3 text-sm"
                  {...register("type")}
                >
                  <option value="URSSAF">Attestation URSSAF</option>
                  <option value="ASSURANCE_CIVILE">
                    Assurance responsabilité civile
                  </option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <Label htmlFor="document-file">
                  Fichier (PDF, JPG ou PNG, 10 Mo max) *
                </Label>
                <input
                  key={fileInputKey}
                  id="document-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 py-1 text-sm file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium"
                  onChange={(event) => {
                    const selectedFile = event.currentTarget.files?.[0];
                    if (selectedFile) {
                      setValue("file", selectedFile, { shouldValidate: true });
                    }
                  }}
                />
                {errors.file && (
                  <p className="text-xs text-destructive">
                    {errors.file.message}
                  </p>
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
                <p
                  role="alert"
                  className="text-sm text-destructive sm:col-span-2"
                >
                  Impossible d’ajouter ce document. Vérifiez le format et la
                  configuration du stockage.
                </p>
              )}
              {uploadMutation.isSuccess && (
                <p
                  role="status"
                  className="text-sm text-green-700 sm:col-span-2"
                >
                  Document ajouté.
                </p>
              )}
            </form>
            <ul className="mt-5 divide-y divide-stone-100 border-t border-stone-200">
              {fournisseur.documents?.map((document) => (
                <li
                  key={document.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-stone-900">
                      {FOURNISSEUR_DOCUMENT_TYPE_LABELS[document.type]}
                    </p>
                    <p className="text-xs text-stone-500">
                      {document.fileName} ·{" "}
                      {new Date(document.uploadedAt).toLocaleDateString(
                        "fr-FR",
                      )}
                    </p>
                  </div>
                  <a
                    href={document.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-orange-700 underline-offset-4 hover:underline"
                  >
                    Consulter
                  </a>
                </li>
              ))}
              {!fournisseur.documents?.length && (
                <li className="py-4 text-sm text-stone-500">
                  Aucun justificatif enregistré.
                </li>
              )}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function ContactDetail({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div>
      <dt className="text-xs font-medium text-stone-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-stone-900">
        {value || "—"}
      </dd>
    </div>
  );
}
