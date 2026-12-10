"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";
import { FOURNISSEUR_TYPE_LABELS } from "@/features/fournisseur/types";

export function FournisseurDetailPage({ id }: { id: string }) {
  const { data: fournisseur, isLoading, isError } = useFournisseur(id);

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
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex items-center gap-3 border-b border-stone-200 pb-5">
          <Link href="/dashboard/reporting" aria-label="Retour au reporting">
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
        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-stone-900">Fiche fournisseur</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-stone-500">Nom</dt>
              <dd className="mt-1 text-sm font-medium text-stone-900">
                {fournisseur.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Type</dt>
              <dd className="mt-1 text-sm font-medium text-stone-900">
                {FOURNISSEUR_TYPE_LABELS[fournisseur.type]}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
