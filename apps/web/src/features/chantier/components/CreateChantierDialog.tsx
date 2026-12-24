"use client";

import dynamic from "next/dynamic";
import { EntityDialog } from "@/components/shared/EntityDialog";

const CreateChantierForm = dynamic(
  () =>
    import("@/features/chantier/components/CreateChantierForm").then(
      (module) => module.CreateChantierForm,
    ),
  {
    loading: () => (
      <p role="status" className="text-sm text-[#74766E]">
        Chargement du formulaire…
      </p>
    ),
  },
);

export function CreateChantierDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  return (
    <EntityDialog
      title="Nouveau chantier"
      description="Renseignez les informations du chantier."
      size="xl"
      tone="paper"
      onClose={onClose}
    >
      <CreateChantierForm onCreated={onClose} onCancel={onClose} />
    </EntityDialog>
  );
}
