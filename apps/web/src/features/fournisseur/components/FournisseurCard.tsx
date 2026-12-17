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

  return (
    <button
      type="button"
      onClick={onClick}
      id={`fournisseur-${fournisseur.id}`}
      className="flex min-h-28 w-full items-center gap-4 rounded-lg border border-stone-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-orange-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
    >
      <div className="rounded-lg bg-orange-50 p-3 text-orange-700">
        <Icon aria-hidden="true" className="size-5" />
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-stone-900">{primaryName}</h3>
        <p className="mt-1 text-sm text-stone-500">
          {FOURNISSEUR_TYPE_LABELS[fournisseur.type]}
        </p>
        {contactName && (
          <p className="mt-1 text-xs text-stone-600">
            Commercial : {contactName}
          </p>
        )}
        {fournisseur.fonction && (
          <p className="mt-1 text-xs text-stone-600">
            Fonction : {fournisseur.fonction}
          </p>
        )}
        {(fournisseur.phone || fournisseur.commercialPhone) && (
          <p className="mt-1 text-xs text-stone-600">
            {fournisseur.phone ?? fournisseur.commercialPhone}
          </p>
        )}
      </div>
    </button>
  );
}
