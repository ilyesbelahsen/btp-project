"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Building2, Plus, Search, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EntityDialog } from "@/components/shared/EntityDialog";
import { PageHeader } from "@/components/shared/PageHeader";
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
      <p role="status" className="text-sm text-[#74766E]">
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
      <p role="status" className="text-sm text-[#74766E]">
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
  const [domaineQuery, setDomaineQuery] = useState("");
  const selectedContact = [
    ...(materiaux.data ?? []),
    ...(sousTraitance.data ?? []),
  ].find((contact) => contact.id === selectedContactId);
  const normalizedDomaineQuery = normalizeSearchText(domaineQuery.trim());
  const totalContacts =
    (materiaux.data?.length ?? 0) + (sousTraitance.data?.length ?? 0);
  const filteredMateriaux = filterByValue(
    materiaux.data ?? [],
    normalizedDomaineQuery,
    (fournisseur) => fournisseur.domaine,
  );
  const filteredSousTraitance = filterByValue(
    sousTraitance.data ?? [],
    normalizedDomaineQuery,
    (fournisseur) => fournisseur.fonction,
  );

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Répertoire de l'entreprise"
          title="Contacts"
          description={
            totalContacts
              ? `${totalContacts} contact${totalContacts === 1 ? "" : "s"}`
              : "Fournisseurs et sous-traitants de l'entreprise"
          }
          action={
            canCreate ? (
              <Button
                size="sm"
                className="h-11 rounded-[4px] bg-[#D86E3B] px-4 font-semibold text-[#FFFEFA] hover:bg-[#252823] focus-visible:ring-2 focus-visible:ring-[#D86E3B] focus-visible:ring-offset-2"
                onClick={() => setIsCreateOpen(true)}
              >
                <Plus className="size-4" />
                Nouveau contact
              </Button>
            ) : undefined
          }
        />

        <div className="relative max-w-md">
          <label htmlFor="contact-domaine-search" className="sr-only">
            Rechercher par domaine ou fonction
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74766E]"
            />
            <Input
              id="contact-domaine-search"
              type="search"
              value={domaineQuery}
              onChange={(event) => setDomaineQuery(event.target.value)}
              placeholder="Rechercher par domaine ou fonction…"
              className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] pl-9 shadow-none focus-visible:ring-[#D86E3B]"
            />
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <FournisseurSection
            title="Fournisseurs de matériaux"
            type="MATERIAUX"
            icon={<Building2 aria-hidden="true" className="size-4" />}
            fournisseurs={filteredMateriaux}
            onSelect={setSelectedContactId}
            isLoading={materiaux.isLoading}
            isError={materiaux.isError}
            hasSearchFilter={normalizedDomaineQuery.length > 0}
          />
          <FournisseurSection
            title="Sous-traitants"
            type="SOUS_TRAITANCE"
            icon={<Wrench aria-hidden="true" className="size-4" />}
            fournisseurs={filteredSousTraitance}
            onSelect={setSelectedContactId}
            isLoading={sousTraitance.isLoading}
            isError={sousTraitance.isError}
            hasSearchFilter={normalizedDomaineQuery.length > 0}
          />
        </div>
      </div>
      {isCreateOpen && (
        <EntityDialog
          title="Nouveau contact"
          description="Fournisseur ou sous-traitant"
          size="md"
          tone="paper"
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
          tone="paper"
          onClose={() => setSelectedContactId(null)}
        >
          <FournisseurDetailPage
            id={selectedContact.id}
            inDialog
            onDeleted={() => setSelectedContactId(null)}
          />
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
  hasSearchFilter,
}: {
  title: string;
  type: FournisseurType;
  icon: React.ReactNode;
  fournisseurs: Fournisseur[];
  onSelect: (id: string) => void;
  isLoading: boolean;
  isError: boolean;
  hasSearchFilter: boolean;
}) {
  return (
    <section
      aria-labelledby={`fournisseurs-${type.toLowerCase()}`}
      className="rounded-lg border border-[#DEDED6] bg-[#ECEBE5] p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between border-b border-[#DEDED6] pb-3">
        <h2
          id={`fournisseurs-${type.toLowerCase()}`}
          className="flex items-center gap-2 text-sm font-semibold text-[#252823]"
        >
          {icon}
          {title}
        </h2>
        {!isLoading && !isError && (
          <span className="font-mono text-[10px] text-[#74766E]">
            {fournisseurs.length} contact{fournisseurs.length === 1 ? "" : "s"}
          </span>
        )}
      </div>
      {isLoading ? (
        <p className="rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-4 text-sm text-[#74766E]">
          Chargement des contacts…
        </p>
      ) : isError ? (
        <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Erreur lors du chargement de cette catégorie.
        </p>
      ) : fournisseurs.length === 0 ? (
        <p className="rounded-md border border-dashed border-[#DEDED6] bg-[#FFFEFA] p-6 text-center text-sm text-[#74766E]">
          {hasSearchFilter
            ? "Aucun contact ne correspond à cette recherche."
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

function filterByValue(
  fournisseurs: Fournisseur[],
  normalizedQuery: string,
  getSearchValue: (fournisseur: Fournisseur) => string | null,
) {
  if (!normalizedQuery) return fournisseurs;
  return fournisseurs.filter((fournisseur) =>
    normalizeSearchText(getSearchValue(fournisseur) ?? "").includes(
      normalizedQuery,
    ),
  );
}

function normalizeSearchText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");
}
