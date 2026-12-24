"use client";

import type { ReactNode } from "react";
import { FournisseurCard } from "@/features/fournisseur/components/FournisseurCard";
import type { Fournisseur, FournisseurType } from "@/features/fournisseur/types";

export function FournisseurSection({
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
  icon: ReactNode;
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
