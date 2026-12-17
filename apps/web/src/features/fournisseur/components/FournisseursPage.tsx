"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Building2, Plus, Search, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { FournisseurCard } from "@/features/fournisseur/components/FournisseurCard";
import { useFournisseurs } from "@/features/fournisseur/hooks/useFournisseurs";
import { useAuthStore } from "@/stores/auth.store";
import { hasRole } from "@/lib/permissions";
import type {
  Fournisseur,
  FournisseurType,
} from "@/features/fournisseur/types";

const CreateFournisseurForm = dynamic(
  () =>
    import("@/features/fournisseur/components/CreateFournisseurForm").then(
      (module) => module.CreateFournisseurForm,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-stone-500">
        Chargement du formulaire…
      </p>
    ),
  },
);

const FournisseurDetailPage = dynamic(
  () =>
    import("@/features/fournisseur/components/FournisseurDetailPage").then(
      (module) => module.FournisseurDetailPage,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-stone-500">
        Chargement de la fiche…
      </p>
    ),
  },
);

export function FournisseursPage() {
  const { user } = useAuthStore();
  const canCreate = hasRole(user?.role, ["ADMIN", "PATRON"]);
  const materiaux = useFournisseurs("MATERIAUX");
  const sousTraitance = useFournisseurs("SOUS_TRAITANCE");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null,
  );
  const [fonctionQuery, setFonctionQuery] = useState("");
  const selectedContact = [
    ...(materiaux.data ?? []),
    ...(sousTraitance.data ?? []),
  ].find((contact) => contact.id === selectedContactId);
  const normalizedFonctionQuery = normalizeSearchText(fonctionQuery.trim());
  const totalContacts =
    (materiaux.data?.length ?? 0) + (sousTraitance.data?.length ?? 0);
  const filteredMateriaux = filterByFonction(
    materiaux.data ?? [],
    normalizedFonctionQuery,
  );
  const filteredSousTraitance = filterByFonction(
    sousTraitance.data ?? [],
    normalizedFonctionQuery,
  );

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
              Répertoire de l&apos;entreprise
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
              Contacts
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
              {totalContacts
                ? `${totalContacts} contact${totalContacts === 1 ? "" : "s"}`
                : "Fournisseurs et sous-traitants de l'entreprise"}
            </p>
          </div>
          {canCreate && (
            <Button size="sm" onClick={() => setIsCreateOpen(true)}>
              <Plus className="size-4" />
              Nouveau contact
            </Button>
          )}
        </header>

        <div className="relative max-w-md">
          <label htmlFor="contact-fonction-search" className="sr-only">
            Rechercher par fonction
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            />
            <Input
              id="contact-fonction-search"
              type="search"
              value={fonctionQuery}
              onChange={(event) => setFonctionQuery(event.target.value)}
              placeholder="Rechercher par fonction…"
              className="h-10 border-stone-200 bg-white pl-9 shadow-sm"
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <FournisseurSection
            title="Fournisseurs de matériaux"
            type="MATERIAUX"
            icon={<Building2 aria-hidden="true" className="size-4" />}
            fournisseurs={filteredMateriaux}
            onSelect={setSelectedContactId}
            isLoading={materiaux.isLoading}
            isError={materiaux.isError}
            hasFonctionFilter={normalizedFonctionQuery.length > 0}
          />
          <FournisseurSection
            title="Sous-traitants"
            type="SOUS_TRAITANCE"
            icon={<Wrench aria-hidden="true" className="size-4" />}
            fournisseurs={filteredSousTraitance}
            onSelect={setSelectedContactId}
            isLoading={sousTraitance.isLoading}
            isError={sousTraitance.isError}
            hasFonctionFilter={normalizedFonctionQuery.length > 0}
          />
        </div>
      </div>
      {isCreateOpen && (
        <EntityDialog
          title="Nouveau contact"
          description="Fournisseur ou sous-traitant"
          size="md"
          onClose={() => setIsCreateOpen(false)}
        >
          <CreateFournisseurForm
            embedded
            onCreated={() => setIsCreateOpen(false)}
          />
        </EntityDialog>
      )}
      {selectedContact && (
        <EntityDialog
          title="Fiche contact"
          description={selectedContact.name}
          size="lg"
          onClose={() => setSelectedContactId(null)}
        >
          <FournisseurDetailPage id={selectedContact.id} inDialog />
        </EntityDialog>
      )}
    </div>
  );
}

function FournisseurSection({
  title,
  type,
  icon,
  fournisseurs,
  onSelect,
  isLoading,
  isError,
  hasFonctionFilter,
}: {
  title: string;
  type: FournisseurType;
  icon: React.ReactNode;
  fournisseurs: Fournisseur[];
  onSelect: (id: string) => void;
  isLoading: boolean;
  isError: boolean;
  hasFonctionFilter: boolean;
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
          {hasFonctionFilter
            ? "Aucun contact ne correspond à cette fonction."
            : "Aucun contact dans cette catégorie."}
        </p>
      ) : (
        <div className="grid gap-3">
          {fournisseurs.map((fournisseur) => (
            <FournisseurCard
              key={fournisseur.id}
              fournisseur={fournisseur}
              onClick={() => onSelect(fournisseur.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function filterByFonction(
  fournisseurs: Fournisseur[],
  normalizedQuery: string,
) {
  if (!normalizedQuery) return fournisseurs;
  return fournisseurs.filter((fournisseur) =>
    normalizeSearchText(fournisseur.fonction ?? "").includes(normalizedQuery),
  );
}

function normalizeSearchText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");
}
