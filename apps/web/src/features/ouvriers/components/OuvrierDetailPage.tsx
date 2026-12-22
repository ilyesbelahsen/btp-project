"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useDeleteOuvrier,
  useOuvrierDetail,
} from "@/features/ouvriers/hooks/useOuvriers";
import { EditOuvrierForm } from "@/features/ouvriers/components/EditOuvrierForm";
import { OuvrierDetailError } from "@/features/ouvriers/components/OuvrierDetailError";
import { OuvrierDetailHeader } from "@/features/ouvriers/components/OuvrierDetailHeader";
import { OuvrierDetailSkeleton } from "@/features/ouvriers/components/OuvrierDetailSkeleton";
import { OuvrierAdministrativeInfo } from "@/features/ouvriers/components/OuvrierAdministrativeInfo";
import { useAuthStore } from "@/stores/auth.store";

type OuvrierDetailPageProps = {
  ouvrierID: string;
  inDialog?: boolean;
  onDeleted?: () => void;
};

export function OuvrierDetailPage({
  ouvrierID,
  inDialog = false,
  onDeleted,
}: OuvrierDetailPageProps) {
  const router = useRouter();
  const { data: ouvrier, isLoading, isError } = useOuvrierDetail(ouvrierID);
  const deleteMutation = useDeleteOuvrier(ouvrierID);
  const canManage = useAuthStore(
    (state) => state.user?.role === "ADMIN" || state.user?.role === "PATRON",
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  if (isLoading) return <OuvrierDetailSkeleton inDialog={inDialog} />;
  if (isError || !ouvrier) return <OuvrierDetailError inDialog={inDialog} />;

  function confirmDelete() {
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        if (onDeleted) {
          onDeleted();
        } else {
          router.replace("/dashboard/ouvriers");
        }
      },
    });
  }

  return (
    <div
      className={
        inDialog ? "space-y-6" : "mx-auto max-w-5xl space-y-8 p-4 sm:p-6 lg:p-8"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <OuvrierDetailHeader
          ouvrier={ouvrier}
          showBackLink={!inDialog}
          inDialog={inDialog}
        />
        {canManage && !isEditing && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                deleteMutation.reset();
                setIsConfirmingDelete(false);
                setIsEditing(true);
              }}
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
                setIsConfirmingDelete(true);
              }}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Supprimer
            </Button>
          </div>
        )}
      </div>
      {isEditing ? (
        <EditOuvrierForm
          ouvrier={ouvrier}
          inDialog={inDialog}
          onCancel={() => setIsEditing(false)}
          onSaved={() => setIsEditing(false)}
        />
      ) : (
        <OuvrierAdministrativeInfo ouvrier={ouvrier} inDialog={inDialog} />
      )}
      {isConfirmingDelete && !isEditing && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm text-destructive">
            Supprimer cette fiche ouvrier ? La suppression est impossible si un
            pointage, une dépense ou une donnée de paie y est rattaché.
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
              Impossible de supprimer cette fiche. Vérifiez qu’aucun historique
              ne lui est rattaché.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
