"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { FournisseurContactSection } from "@/features/fournisseur/components/FournisseurContactSection";
import { useFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";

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
  const { data: fournisseur, isLoading, isError } = useFournisseur(id);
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
        <FournisseurContactSection
          fournisseur={fournisseur}
          inDialog={inDialog}
          onDeleted={onDeleted}
        />
      </div>
    </div>
  );
}
