"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Select } from "@/components/ui/select";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import { useAuthStore } from "@/stores/auth.store";
import { CreateNoteFraisForm } from "@/features/note-frais/components/CreateNoteFraisForm";
import { NoteFraisRow } from "@/features/note-frais/components/NoteFraisRow";
import { useNotesFrais } from "@/features/note-frais/hooks/useNotesFrais";
import {
  NOTE_FRAIS_STATUTS,
  NOTE_FRAIS_STATUT_LABELS,
  type NoteFraisStatut,
} from "@/features/note-frais/types";

type StatutFiltre = NoteFraisStatut | "TOUTES";

export function NotesFraisPage() {
  const user = useAuthStore((state) => state.user);
  const [chantierId, setChantierId] = useState("");
  const [statut, setStatut] = useState<StatutFiltre>("TOUTES");
  const canValidate =
    user?.role === "ADMIN" ||
    user?.role === "PATRON" ||
    user?.role === "COMPTABLE";
  const { data: chantiers } = useChantiers();
  const {
    data: notesFrais,
    isLoading,
    isError,
  } = useNotesFrais(chantierId || undefined);
  const filteredNotes = notesFrais?.filter(
    (noteFrais) => statut === "TOUTES" || noteFrais.statut === statut,
  );

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-8">
          <PageHeader
            eyebrow="Frais professionnels"
            title="Notes de frais"
            description="Déclarations, validation et suivi des remboursements."
          />
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
          <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#DEDED6] pb-3">
              <div>
                <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                  Déclarations
                </h2>
                <p className="mt-1 text-xs text-[#74766E]">
                  Les notes acceptées restent à rembourser jusqu’à confirmation.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Select
                  aria-label="Filtrer par chantier"
                  value={chantierId}
                  onChange={(event) => setChantierId(event.target.value)}
                  className="h-10 min-w-40 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-xs text-[#41443D]"
                >
                  <option value="">Tous les chantiers</option>
                  {chantiers?.map((chantier) => (
                    <option key={chantier.id} value={chantier.id}>
                      {chantier.name}
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="Filtrer par statut"
                  value={statut}
                  onChange={(event) =>
                    setStatut(event.target.value as StatutFiltre)
                  }
                  className="h-10 min-w-36 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-xs text-[#41443D]"
                >
                  <option value="TOUTES">Tous les statuts</option>
                  {NOTE_FRAIS_STATUTS.map((status) => (
                    <option key={status} value={status}>
                      {NOTE_FRAIS_STATUT_LABELS[status]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-3">
              {isLoading &&
                [...Array(3)].map((_, index) => (
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-lg border border-[#DEDED6] bg-[#F6F5F1]"
                  />
                ))}
              {isError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  Impossible de charger les notes de frais. Réessayez.
                </p>
              )}
              {!isLoading && !isError && filteredNotes?.length === 0 && (
                <div className="rounded-lg border border-dashed border-[#DEDED6] bg-[#F6F5F1] p-8 text-center">
                  <p className="text-sm text-[#74766E]">
                    Aucune note de frais pour ces filtres.
                  </p>
                </div>
              )}
              {filteredNotes?.map((noteFrais) => (
                <NoteFraisRow
                  key={noteFrais.id}
                  noteFrais={noteFrais}
                  canValidate={canValidate}
                />
              ))}
            </div>
          </section>
          <aside className="lg:sticky lg:top-5">
            <CreateNoteFraisForm />
          </aside>
        </div>
      </div>
    </div>
  );
}
