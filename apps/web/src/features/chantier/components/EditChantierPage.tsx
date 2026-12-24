"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EditChantierForm } from "@/features/chantier/components/EditChantierForm";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import { useEditChantierForm } from "@/features/chantier/hooks/useEditChantierForm";

type EditChantierPageProps = {
  chantierId: string;
};

export function EditChantierPage({ chantierId }: EditChantierPageProps) {
  const { data: chantiers, isLoading } = useChantiers();
  const chantier = chantiers?.find((current) => current.id === chantierId);
  const form = useEditChantierForm(chantierId, chantier);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="h-10 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (!chantier) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <p className="text-sm text-destructive">Chantier introuvable.</p>
      </div>
    );
  }

  if (chantier.status !== "EN_COURS") {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          Ce chantier est terminé et ne peut plus être modifié.
        </p>
        <Link href="/dashboard/chantiers">
          <Button variant="ghost" size="sm" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <EditChantierForm
      chantierName={chantier.name}
      register={form.register}
      errors={form.errors}
      handleSubmit={form.handleSubmit}
      onSubmit={form.onSubmit}
      onCancel={form.onCancel}
      mutationPending={form.mutation.isPending}
      mutationError={form.mutation.isError}
      budgetTotal={form.budgetTotal}
      estimatedMargin={form.estimatedMargin}
      guaranteeActive={form.guaranteeActive}
      guaranteeRate={form.guaranteeRate}
      sellingPrice={form.sellingPrice}
    />
  );
}