import type { FactureDetail } from "@/features/facturation/types";
import { formatDate, formatMoney } from "@/features/facturation/facture-detail.utils";

export function FactureEncaissements({
  encaissements,
}: {
  encaissements: FactureDetail["encaissements"];
}) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 font-semibold text-stone-900">Encaissements</h2>
      {encaissements.length ? (
        <ul className="divide-y divide-stone-100">
          {encaissements.map((encaissement) => (
            <li
              key={encaissement.id}
              className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium text-stone-900">
                  {formatDate(encaissement.date)}
                </p>
                {encaissement.reference && (
                  <p className="text-xs text-stone-500">
                    Référence : {encaissement.reference}
                  </p>
                )}
                {encaissement.commentaire && (
                  <p className="text-xs text-stone-500">
                    {encaissement.commentaire}
                  </p>
                )}
              </div>
              <span className="text-sm font-semibold tabular-nums text-stone-900">
                {formatMoney(encaissement.montant)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-stone-500">
          Aucun encaissement enregistré pour cette facture.
        </p>
      )}
    </section>
  );
}
