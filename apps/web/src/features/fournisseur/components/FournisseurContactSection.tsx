"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FournisseurContactDetails } from "@/features/fournisseur/components/FournisseurContactDetails";
import { FournisseurContactEditForm } from "@/features/fournisseur/components/FournisseurContactEditForm";
import { FournisseurDocumentsSection } from "@/features/fournisseur/components/FournisseurDocumentsSection";
import { useFournisseurContactForm } from "@/features/fournisseur/hooks/useFournisseurContactForm";
import type { Fournisseur } from "@/features/fournisseur/types";
import { useAuthStore } from "@/stores/auth.store";

export function FournisseurContactSection({
  fournisseur,
  inDialog,
  onDeleted,
}: {
  fournisseur: Fournisseur;
  inDialog: boolean;
  onDeleted?: () => void;
}) {
  const canEditContact = useAuthStore(
    (state) => state.user?.role === "ADMIN" || state.user?.role === "PATRON",
  );
  const contact = useFournisseurContactForm(fournisseur, onDeleted);

  return (
    <>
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
          {canEditContact && !contact.isEditing && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={contact.startEditing}
              >
                <Pencil aria-hidden="true" className="size-4" />
                Modifier
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={contact.startDeleteConfirmation}
              >
                <Trash2 aria-hidden="true" className="size-4" />
                Supprimer
              </Button>
            </div>
          )}
        </div>
        {contact.isEditing ? (
          <FournisseurContactEditForm
            type={fournisseur.type}
            inDialog={inDialog}
            isPending={contact.updateMutation.isPending}
            isError={contact.updateMutation.isError}
            register={contact.form.register}
            errors={contact.form.formState.errors}
            handleSubmit={contact.form.handleSubmit}
            onSubmit={contact.submitContact}
            onCancel={contact.cancelEditing}
          />
        ) : (
          <FournisseurContactDetails
            fournisseur={fournisseur}
            inDialog={inDialog}
          />
        )}
        {contact.isConfirmingDelete && !contact.isEditing && (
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
                onClick={contact.confirmDelete}
                disabled={contact.deleteMutation.isPending}
              >
                {contact.deleteMutation.isPending ? "Suppression…" : "Confirmer"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={contact.cancelDeleteConfirmation}
              >
                Annuler
              </Button>
            </div>
            {contact.deleteMutation.isError && (
              <p role="alert" className="w-full text-sm text-destructive">
                Impossible de supprimer ce contact. Vérifiez qu’aucune dépense
                ne lui est rattachée.
              </p>
            )}
          </div>
        )}
      </section>
      <FournisseurDocumentsSection
        fournisseur={fournisseur}
        canManage={canEditContact}
        inDialog={inDialog}
      />
    </>
  );
}
