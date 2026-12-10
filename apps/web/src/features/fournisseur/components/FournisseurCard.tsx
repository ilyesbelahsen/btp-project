import { Building2, Wrench } from "lucide-react";
import {
  FOURNISSEUR_TYPE_LABELS,
  type Fournisseur,
} from "@/features/fournisseur/types";

export function FournisseurCard({ fournisseur }: { fournisseur: Fournisseur }) {
  const isMateriaux = fournisseur.type === "MATERIAUX";
  const Icon = isMateriaux ? Building2 : Wrench;

  return (
    <article
      id={`fournisseur-${fournisseur.id}`}
      className="flex min-h-28 items-center gap-4 rounded-lg border border-stone-200 bg-white p-4 shadow-sm"
    >
      <div className="rounded-lg bg-orange-50 p-3 text-orange-700">
        <Icon aria-hidden="true" className="size-5" />
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-stone-900">
          {fournisseur.name}
        </h3>
        <p className="mt-1 text-sm text-stone-500">
          {FOURNISSEUR_TYPE_LABELS[fournisseur.type]}
        </p>
      </div>
    </article>
  );
}
