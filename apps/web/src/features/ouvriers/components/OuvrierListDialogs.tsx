"use client";

import dynamic from "next/dynamic";
import { EntityDialog } from "@/components/shared/EntityDialog";
import type { Ouvrier } from "@/features/ouvriers/types";

const CreateOuvrierPage = dynamic(
  () =>
    import("@/features/ouvriers/components/CreateOuvrierPage").then(
      (module) => module.CreateOuvrierPage,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-stone-500">
        Chargement du formulaire…
      </p>
    ),
  },
);

const OuvrierDetailPage = dynamic(
  () =>
    import("@/features/ouvriers/components/OuvrierDetailPage").then(
      (module) => module.OuvrierDetailPage,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-[#74766E]">
        Chargement de la fiche…
      </p>
    ),
  },
);

export function OuvrierListDialogs({
  isCreateOpen,
  selectedWorker,
  onCloseCreate,
  onCloseDetail,
}: {
  isCreateOpen: boolean;
  selectedWorker: Ouvrier | undefined;
  onCloseCreate: () => void;
  onCloseDetail: () => void;
}) {
  return (
    <>
      {isCreateOpen && (
        <EntityDialog
          title="Nouvel ouvrier"
          description="Informations administratives et contrat"
          size="lg"
          tone="paper"
          onClose={onCloseCreate}
        >
          <CreateOuvrierPage inDialog onClose={onCloseCreate} />
        </EntityDialog>
      )}
      {selectedWorker && (
        <EntityDialog
          title="Fiche ouvrier"
          description={`${selectedWorker.lastName.toLocaleUpperCase("fr")} ${selectedWorker.firstName}`}
          size="xl"
          tone="paper"
          onClose={onCloseDetail}
        >
          <OuvrierDetailPage
            ouvrierID={selectedWorker.id}
            inDialog
            onDeleted={onCloseDetail}
          />
        </EntityDialog>
      )}
    </>
  );
}
