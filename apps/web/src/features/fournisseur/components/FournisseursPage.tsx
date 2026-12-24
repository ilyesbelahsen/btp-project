"use client";

import { useState } from "react";
import { Building2, Plus, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { FournisseurDialogs } from "@/features/fournisseur/components/FournisseurDialogs";
import { FournisseurSearch } from "@/features/fournisseur/components/FournisseurSearch";
import { FournisseurSection } from "@/features/fournisseur/components/FournisseurSection";
import { useFournisseurs } from "@/features/fournisseur/hooks/useFournisseurs";
import {
  filterFournisseursByValue,
  normalizeSearchText,
} from "@/features/fournisseur/search.utils";
import { useAuthStore } from "@/stores/auth.store";
import { hasRole } from "@/lib/permissions";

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
  const fournisseursMateriaux = materiaux.data ?? [];
  const fournisseursSousTraitance = sousTraitance.data ?? [];
  const selectedContact = [
    ...fournisseursMateriaux,
    ...fournisseursSousTraitance,
  ].find((contact) => contact.id === selectedContactId);
  const totalContacts =
    fournisseursMateriaux.length + fournisseursSousTraitance.length;
  const filteredMateriaux = filterFournisseursByValue(
    fournisseursMateriaux,
    domaineQuery,
    (fournisseur) => fournisseur.domaine,
  );
  const filteredSousTraitance = filterFournisseursByValue(
    fournisseursSousTraitance,
    domaineQuery,
    (fournisseur) => fournisseur.fonction,
  );
  const hasSearchFilter = normalizeSearchText(domaineQuery.trim()).length > 0;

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
        <FournisseurSearch
          query={domaineQuery}
          onQueryChange={setDomaineQuery}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <FournisseurSection
            title="Fournisseurs de matériaux"
            type="MATERIAUX"
            icon={<Building2 aria-hidden="true" className="size-4" />}
            fournisseurs={filteredMateriaux}
            onSelect={setSelectedContactId}
            isLoading={materiaux.isLoading}
            isError={materiaux.isError}
            hasSearchFilter={hasSearchFilter}
          />
          <FournisseurSection
            title="Sous-traitants"
            type="SOUS_TRAITANCE"
            icon={<Wrench aria-hidden="true" className="size-4" />}
            fournisseurs={filteredSousTraitance}
            onSelect={setSelectedContactId}
            isLoading={sousTraitance.isLoading}
            isError={sousTraitance.isError}
            hasSearchFilter={hasSearchFilter}
          />
        </div>
      </div>
      <FournisseurDialogs
        isCreateOpen={isCreateOpen}
        selectedContact={selectedContact}
        onCloseCreate={() => setIsCreateOpen(false)}
        onCloseDetails={() => setSelectedContactId(null)}
      />
    </div>
  );
}
