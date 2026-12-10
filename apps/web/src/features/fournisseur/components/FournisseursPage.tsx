"use client";

import { Building2, Wrench } from "lucide-react";
import { CreateFournisseurForm } from "@/features/fournisseur/components/CreateFournisseurForm";
import { FournisseurCard } from "@/features/fournisseur/components/FournisseurCard";
import { useFournisseurs } from "@/features/fournisseur/hooks/useFournisseurs";
import { useAuthStore } from "@/stores/auth.store";
import { hasRole } from "@/lib/permissions";
import type {
  Fournisseur,
  FournisseurType,
} from "@/features/fournisseur/types";

export function FournisseursPage() {
  const { user } = useAuthStore();
  const canCreate = hasRole(user?.role, ["ADMIN", "PATRON"]);
  const materiaux = useFournisseurs("MATERIAUX");
  const sousTraitance = useFournisseurs("SOUS_TRAITANCE");

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <header className="border-b border-stone-200 pb-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
            Répertoire de l&apos;entreprise
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
            Contacts fournisseurs
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            Retrouvez les fournisseurs de matériaux et les sous-traitants de
            votre entreprise.
          </p>
        </header>

        {canCreate && <CreateFournisseurForm />}

        <div className="grid gap-6 lg:grid-cols-2">
          <FournisseurSection
            title="Fournisseurs de matériaux"
            type="MATERIAUX"
            icon={<Building2 aria-hidden="true" className="size-4" />}
            fournisseurs={materiaux.data ?? []}
            isLoading={materiaux.isLoading}
            isError={materiaux.isError}
          />
          <FournisseurSection
            title="Sous-traitants"
            type="SOUS_TRAITANCE"
            icon={<Wrench aria-hidden="true" className="size-4" />}
            fournisseurs={sousTraitance.data ?? []}
            isLoading={sousTraitance.isLoading}
            isError={sousTraitance.isError}
          />
        </div>
      </div>
    </div>
  );
}

function FournisseurSection({
  title,
  type,
  icon,
  fournisseurs,
  isLoading,
  isError,
}: {
  title: string;
  type: FournisseurType;
  icon: React.ReactNode;
  fournisseurs: Fournisseur[];
  isLoading: boolean;
  isError: boolean;
}) {
  return (
    <section
      aria-labelledby={`fournisseurs-${type.toLowerCase()}`}
      className="rounded-lg border border-stone-200 bg-stone-100/70 p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3">
        <h2
          id={`fournisseurs-${type.toLowerCase()}`}
          className="flex items-center gap-2 text-sm font-semibold text-stone-900"
        >
          {icon}
          {title}
        </h2>
        {!isLoading && !isError && (
          <span className="text-xs text-stone-500">
            {fournisseurs.length} contact{fournisseurs.length === 1 ? "" : "s"}
          </span>
        )}
      </div>
      {isLoading ? (
        <p className="rounded-lg bg-white p-4 text-sm text-stone-500">
          Chargement des contacts…
        </p>
      ) : isError ? (
        <p className="rounded-lg bg-white p-4 text-sm text-red-700">
          Erreur lors du chargement de cette catégorie.
        </p>
      ) : fournisseurs.length === 0 ? (
        <p className="rounded-lg border border-dashed border-stone-300 bg-white p-6 text-center text-sm text-stone-500">
          Aucun contact dans cette catégorie.
        </p>
      ) : (
        <div className="grid gap-3">
          {fournisseurs.map((fournisseur) => (
            <FournisseurCard key={fournisseur.id} fournisseur={fournisseur} />
          ))}
        </div>
      )}
    </section>
  );
}
