"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, FileUp, Pencil, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth.store";
import { FournisseurDocumentRow } from "@/features/fournisseur/components/FournisseurDocumentRow";
import {
  useDeleteFournisseur,
  useFournisseur,
  useUpdateFournisseur,
  useUploadFournisseurDocument,
} from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateFournisseurSchema,
  CreateFournisseurDocumentSchema,
  type CreateFournisseurFormData,
  type CreateFournisseurFormInput,
  type CreateFournisseurDocumentFormData,
} from "@/features/fournisseur/schemas";
import {
  FOURNISSEUR_TYPE_LABELS,
  type CreateFournisseurDto,
  type Fournisseur,
} from "@/features/fournisseur/types";

const dialogControlClassName =
  "h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]";

export function FournisseurDetailPage({
  id,
  inDialog = false,
  onDeleted,
  returnToReporting,
}: {
  id: string;
  inDialog?: boolean;
  onDeleted?: () => void;
  returnToReporting?: string | null;
}) {
  const router = useRouter();
  const { data: fournisseur, isLoading, isError } = useFournisseur(id);
  const uploadMutation = useUploadFournisseurDocument(id);
  const updateMutation = useUpdateFournisseur(id);
  const deleteMutation = useDeleteFournisseur(id);
  const canEditContact = useAuthStore(
    (state) => state.user?.role === "ADMIN" || state.user?.role === "PATRON",
  );
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [isConfirmingContactDelete, setIsConfirmingContactDelete] =
    useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const {
    register: registerDocument,
    handleSubmit: handleDocumentSubmit,
    reset: resetDocument,
    setValue: setDocumentValue,
    control: documentControl,
    formState: { errors: documentErrors },
  } = useForm<CreateFournisseurDocumentFormData>({
    resolver: zodResolver(CreateFournisseurDocumentSchema),
    defaultValues: { type: "URSSAF", customType: "" },
  });
  const {
    register: registerContact,
    handleSubmit: handleContactSubmit,
    reset: resetContact,
    formState: { errors: contactErrors },
  } = useForm<CreateFournisseurFormInput, unknown, CreateFournisseurFormData>({
    resolver: zodResolver(CreateFournisseurSchema),
    defaultValues: emptyContactForm(),
  });
  const selectedDocumentType = useWatch({
    control: documentControl,
    name: "type",
  });

  function submitDocument(values: CreateFournisseurDocumentFormData) {
    uploadMutation.mutate(values, {
      onSuccess: () => {
        resetDocument({ type: values.type, customType: "" });
        setFileInputKey((key) => key + 1);
      },
    });
  }

  function startEditingContact() {
    if (!fournisseur) return;
    updateMutation.reset();
    setIsConfirmingContactDelete(false);
    resetContact(getContactFormValues(fournisseur));
    setIsEditingContact(true);
  }

  function cancelEditingContact() {
    updateMutation.reset();
    setIsEditingContact(false);
  }

  function submitContact(values: CreateFournisseurFormData) {
    updateMutation.mutate(toFournisseurDto(values), {
      onSuccess: () => setIsEditingContact(false),
    });
  }

  function confirmDeleteContact() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        if (onDeleted) {
          onDeleted();
        } else {
          router.replace("/dashboard/contacts");
        }
      },
    });
  }

  if (isLoading) {
    return (
      <p
        className={
          inDialog
            ? "rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-4 text-sm text-[#74766E]"
            : "m-6 rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-500"
        }
      >
        Chargement du fournisseur…
      </p>
    );
  }
  if (isError || !fournisseur) {
    return (
      <p
        className={
          inDialog
            ? "rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            : "m-6 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        }
      >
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
          <PageHeader
            eyebrow="Contacts fournisseurs"
            title={fournisseur.name}
            leading={
              <Link
                href={returnToReporting ?? "/dashboard/contacts"}
                aria-label={
                  returnToReporting
                    ? "Retour au reporting"
                    : "Retour aux contacts"
                }
              >
                <Button variant="ghost" size="icon">
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </Button>
              </Link>
            }
          />
        )}
        <section
          className={
            inDialog
              ? "rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5"
              : "rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
          }
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              className={
                inDialog
                  ? "font-semibold text-[#252823]"
                  : "font-semibold text-stone-900"
              }
            >
              Coordonnées du contact
            </h2>
            {canEditContact && !isEditingContact && (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={startEditingContact}
                >
                  <Pencil aria-hidden="true" className="size-4" />
                  Modifier
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    deleteMutation.reset();
                    setIsConfirmingContactDelete(true);
                  }}
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  Supprimer
                </Button>
              </div>
            )}
          </div>
          {isEditingContact ? (
            <form
              onSubmit={handleContactSubmit(submitContact)}
              className="mt-4 grid gap-4 sm:grid-cols-2"
            >
              <input type="hidden" {...registerContact("type")} />
              {fournisseur.type === "MATERIAUX" ? (
                <>
                  <ContactEditField
                    label="Nom de la société *"
                    name="companyName"
                    register={registerContact}
                    error={contactErrors.companyName?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Prénom du commercial *"
                    name="commercialFirstName"
                    register={registerContact}
                    error={contactErrors.commercialFirstName?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Nom du commercial *"
                    name="commercialLastName"
                    register={registerContact}
                    error={contactErrors.commercialLastName?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Téléphone du commercial"
                    name="commercialPhone"
                    type="tel"
                    register={registerContact}
                    error={contactErrors.commercialPhone?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Adresse mail du commercial"
                    name="commercialEmail"
                    type="email"
                    register={registerContact}
                    error={contactErrors.commercialEmail?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Domaine"
                    name="domaine"
                    register={registerContact}
                    error={contactErrors.domaine?.message}
                    inDialog={inDialog}
                  />
                </>
              ) : (
                <>
                  <ContactEditField
                    label="Nom *"
                    name="lastName"
                    register={registerContact}
                    error={contactErrors.lastName?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Prénom *"
                    name="firstName"
                    register={registerContact}
                    error={contactErrors.firstName?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Téléphone"
                    name="phone"
                    type="tel"
                    register={registerContact}
                    error={contactErrors.phone?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Adresse mail"
                    name="email"
                    type="email"
                    register={registerContact}
                    error={contactErrors.email?.message}
                    inDialog={inDialog}
                  />
                  <ContactEditField
                    label="Fonction"
                    name="fonction"
                    register={registerContact}
                    error={contactErrors.fonction?.message}
                    inDialog={inDialog}
                  />
                </>
              )}
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button type="submit" disabled={updateMutation.isPending}>
                  <Save aria-hidden="true" className="size-4" />
                  {updateMutation.isPending ? "Enregistrement…" : "Enregistrer"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={cancelEditingContact}
                >
                  <X aria-hidden="true" className="size-4" />
                  Annuler
                </Button>
              </div>
              {updateMutation.isError && (
                <p
                  role="alert"
                  className="text-sm text-destructive sm:col-span-2"
                >
                  Impossible de modifier les coordonnées. Réessayez.
                </p>
              )}
            </form>
          ) : (
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt
                  className={`text-xs font-medium ${
                    inDialog ? "text-[#74766E]" : "text-stone-500"
                  }`}
                >
                  {fournisseur.type === "MATERIAUX"
                    ? "Société"
                    : "Sous-traitant"}
                </dt>
                <dd
                  className={`mt-1 text-sm font-medium ${
                    inDialog ? "text-[#252823]" : "text-stone-900"
                  }`}
                >
                  {fournisseur.type === "MATERIAUX"
                    ? (fournisseur.companyName ?? fournisseur.name)
                    : [fournisseur.lastName, fournisseur.firstName]
                        .filter(Boolean)
                        .join(" ") || fournisseur.name}
                </dd>
              </div>
              <div>
                <dt
                  className={`text-xs font-medium ${
                    inDialog ? "text-[#74766E]" : "text-stone-500"
                  }`}
                >
                  Type
                </dt>
                <dd
                  className={`mt-1 text-sm font-medium ${
                    inDialog ? "text-[#252823]" : "text-stone-900"
                  }`}
                >
                  {FOURNISSEUR_TYPE_LABELS[fournisseur.type]}
                </dd>
              </div>
              {fournisseur.type === "MATERIAUX" ? (
                <>
                  <ContactDetail
                    label="Prénom du commercial"
                    value={fournisseur.commercialFirstName}
                    inDialog={inDialog}
                  />
                  <ContactDetail
                    label="Nom du commercial"
                    value={fournisseur.commercialLastName}
                    inDialog={inDialog}
                  />
                  <ContactDetail
                    label="Téléphone du commercial"
                    value={fournisseur.commercialPhone}
                    inDialog={inDialog}
                  />
                  <ContactDetail
                    label="Adresse mail du commercial"
                    value={fournisseur.commercialEmail}
                    inDialog={inDialog}
                  />
                </>
              ) : (
                <>
                  <ContactDetail
                    label="Fonction"
                    value={fournisseur.fonction}
                    inDialog={inDialog}
                  />
                  <ContactDetail
                    label="Téléphone"
                    value={fournisseur.phone}
                    inDialog={inDialog}
                  />
                  <ContactDetail
                    label="Adresse mail"
                    value={fournisseur.email}
                    inDialog={inDialog}
                  />
                </>
              )}
              {fournisseur.type === "MATERIAUX" && (
                <ContactDetail
                  label="Domaine"
                  value={fournisseur.domaine}
                  inDialog={inDialog}
                />
              )}
            </dl>
          )}
          {isConfirmingContactDelete && !isEditingContact && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3">
              <p className="text-sm text-destructive">
                Supprimer ce contact et ses documents ? La suppression est
                impossible si une dépense y est rattachée.
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={confirmDeleteContact}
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
                    setIsConfirmingContactDelete(false);
                  }}
                >
                  Annuler
                </Button>
              </div>
              {deleteMutation.isError && (
                <p role="alert" className="w-full text-sm text-destructive">
                  Impossible de supprimer ce contact. Vérifiez qu’aucune dépense
                  ne lui est rattachée.
                </p>
              )}
            </div>
          )}
        </section>
        {fournisseur.type === "SOUS_TRAITANCE" && (
          <section
            className={
              inDialog
                ? "rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5"
                : "rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
            }
          >
            <div className="flex items-start gap-3">
              <div
                className={
                  inDialog
                    ? "rounded-md bg-[#F5EDE7] p-2 text-[#D86E3B]"
                    : "rounded-lg bg-orange-50 p-2 text-orange-700"
                }
              >
                <FileUp aria-hidden="true" className="size-5" />
              </div>
              <div>
                <h2
                  className={
                    inDialog
                      ? "font-semibold text-[#252823]"
                      : "font-semibold text-stone-900"
                  }
                >
                  Documents administratifs
                </h2>
                <p
                  className={`mt-1 text-sm ${
                    inDialog ? "text-[#74766E]" : "text-stone-500"
                  }`}
                >
                  Ajoutez les justificatifs URSSAF, d’assurance responsabilité
                  civile ou tout autre document utile.
                </p>
              </div>
            </div>
            <form
              onSubmit={handleDocumentSubmit(submitDocument)}
              className="mt-5 grid gap-4 sm:grid-cols-2 sm:items-end"
            >
              <div className="flex flex-col gap-1">
                <Label htmlFor="document-type">Type de document *</Label>
                <select
                  id="document-type"
                  className={
                    inDialog
                      ? dialogControlClassName
                      : "h-10 rounded-md border border-stone-300 bg-white px-3 text-sm"
                  }
                  {...registerDocument("type")}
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
                  <Label htmlFor="document-custom-type">
                    Type de document *
                  </Label>
                  <Input
                    id="document-custom-type"
                    maxLength={100}
                    className={inDialog ? dialogControlClassName : undefined}
                    {...registerDocument("customType")}
                  />
                  {documentErrors.customType && (
                    <p className="text-xs text-destructive">
                      {documentErrors.customType.message}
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
                      setDocumentValue("file", selectedFile, {
                        shouldValidate: true,
                      });
                    }
                  }}
                />
                {documentErrors.file && (
                  <p className="text-xs text-destructive">
                    {documentErrors.file.message}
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
            <ul
              className={
                inDialog
                  ? "mt-5 divide-y divide-[#DEDED6] border-t border-[#DEDED6]"
                  : "mt-5 divide-y divide-stone-100 border-t border-stone-200"
              }
            >
              {fournisseur.documents?.map((document) => (
                <FournisseurDocumentRow
                  key={document.id}
                  document={document}
                  fournisseurId={fournisseur.id}
                  canManage={canEditContact}
                  inDialog={inDialog}
                />
              ))}
              {!fournisseur.documents?.length && (
                <li
                  className={`py-4 text-sm ${
                    inDialog ? "text-[#74766E]" : "text-stone-500"
                  }`}
                >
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
  inDialog = false,
}: {
  label: string;
  value: string | null;
  inDialog?: boolean;
}) {
  return (
    <div>
      <dt
        className={`text-xs font-medium ${
          inDialog ? "text-[#74766E]" : "text-stone-500"
        }`}
      >
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm font-medium ${
          inDialog ? "text-[#252823]" : "text-stone-900"
        }`}
      >
        {value || "—"}
      </dd>
    </div>
  );
}

function ContactEditField({
  label,
  name,
  register,
  error,
  type = "text",
  inDialog = false,
}: {
  label: string;
  name: keyof CreateFournisseurFormInput;
  register: UseFormRegister<CreateFournisseurFormInput>;
  error?: string;
  type?: string;
  inDialog?: boolean;
}) {
  const id = `contact-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        className={inDialog ? dialogControlClassName : undefined}
        {...register(name)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function emptyContactForm(): CreateFournisseurFormInput {
  return {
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
  };
}

function getContactFormValues(
  fournisseur: Fournisseur,
): CreateFournisseurFormInput {
  return {
    companyName: fournisseur.companyName ?? "",
    commercialFirstName: fournisseur.commercialFirstName ?? "",
    commercialLastName: fournisseur.commercialLastName ?? "",
    commercialPhone: fournisseur.commercialPhone ?? "",
    commercialEmail: fournisseur.commercialEmail ?? "",
    domaine: fournisseur.domaine ?? "",
    fonction: fournisseur.fonction ?? "",
    firstName: fournisseur.firstName ?? "",
    lastName: fournisseur.lastName ?? "",
    phone: fournisseur.phone ?? "",
    email: fournisseur.email ?? "",
    type: fournisseur.type,
  };
}

function toFournisseurDto(
  values: CreateFournisseurFormData,
): CreateFournisseurDto {
  if (values.type === "MATERIAUX") {
    return {
      type: values.type,
      companyName: values.companyName,
      commercialFirstName: values.commercialFirstName,
      commercialLastName: values.commercialLastName,
      commercialPhone: values.commercialPhone || undefined,
      commercialEmail: values.commercialEmail || undefined,
      domaine: values.domaine || undefined,
    };
  }
  return {
    type: values.type,
    firstName: values.firstName,
    lastName: values.lastName,
    fonction: values.fonction || undefined,
    phone: values.phone || undefined,
    email: values.email || undefined,
  };
}
