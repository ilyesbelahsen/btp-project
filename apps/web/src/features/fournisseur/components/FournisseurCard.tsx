import { Building2, Wrench } from "lucide-react";
import {
  FOURNISSEUR_TYPE_LABELS,
  type Fournisseur,
} from "@/features/fournisseur/types";

export function FournisseurCard({
  fournisseur,
  onClick,
}: {
  fournisseur: Fournisseur;
  onClick: () => void;
}) {
  const isMateriaux = fournisseur.type === "MATERIAUX";
  const Icon = isMateriaux ? Building2 : Wrench;
  const primaryName =
    fournisseur.type === "MATERIAUX"
      ? (fournisseur.companyName ?? fournisseur.name)
      : [fournisseur.lastName, fournisseur.firstName]
          .filter(Boolean)
          .join(" ") || fournisseur.name;
  const contactName =
    fournisseur.type === "MATERIAUX"
      ? [fournisseur.commercialFirstName, fournisseur.commercialLastName]
          .filter(Boolean)
          .join(" ")
      : null;
  const specialization =
    fournisseur.type === "MATERIAUX"
      ? fournisseur.domaine
      : fournisseur.fonction;
  const specializationLabel =
    fournisseur.type === "MATERIAUX" ? "Domaine" : "Fonction";

  return (
    <button
      type="button"
      onClick={onClick}
      id={`fournisseur-${fournisseur.id}`}
      className="flex min-h-28 w-full items-center gap-4 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 text-left transition-colors duration-150 hover:bg-[#EAE9E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D86E3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F1]"
    >
      <div className="rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
        <Icon aria-hidden="true" className="size-5" />
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-[#252823]">{primaryName}</h3>
        <p className="mt-1 text-sm text-[#74766E]">
          {FOURNISSEUR_TYPE_LABELS[fournisseur.type]}
        </p>
        {contactName && (
          <p className="mt-1 text-xs text-[#41443D]">
            Commercial : {contactName}
          </p>
        )}
        {specialization && (
          <p className="mt-1 text-xs text-[#41443D]">
            {specializationLabel} : {specialization}
          </p>
        )}
        {(fournisseur.phone || fournisseur.commercialPhone) && (
          <p className="mt-1 text-xs text-[#41443D]">
            {fournisseur.phone ?? fournisseur.commercialPhone}
          </p>
        )}
      </div>
    </button>
  );
}
