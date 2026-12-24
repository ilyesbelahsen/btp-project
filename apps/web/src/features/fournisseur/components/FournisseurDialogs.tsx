"use client";

import dynamic from "next/dynamic";
import { EntityDialog } from "@/components/shared/EntityDialog";
import type { Fournisseur } from "@/features/fournisseur/types";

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

export function FournisseurDialogs({
  isCreateOpen,
  selectedContact,
  onCloseCreate,
  onCloseDetails,
}: {
  isCreateOpen: boolean;
  selectedContact: Fournisseur | undefined;
  onCloseCreate: () => void;
  onCloseDetails: () => void;
}) {
  return (
    <>
      {isCreateOpen && (
        <EntityDialog
          title="Nouveau contact"
          description="Fournisseur ou sous-traitant"
          size="md"
          tone="paper"
          onClose={onCloseCreate}
        >
          <CreateFournisseurForm embedded onCreated={onCloseCreate} />
        </EntityDialog>
      )}
      {selectedContact && (
        <EntityDialog
          title="Fiche contact"
          description={selectedContact.name}
          size="lg"
          tone="paper"
          onClose={onCloseDetails}
        >
          <FournisseurDetailPage
            id={selectedContact.id}
            inDialog
            onDeleted={onCloseDetails}
          />
        </EntityDialog>
      )}
    </>
  );
}
