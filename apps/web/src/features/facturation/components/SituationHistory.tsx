import Link from "next/link";
import type { Situation } from "@/features/facturation/types";
import {
  formatDate,
  formatEuro,
  formatMonth,
} from "@/features/facturation/components/situation-formatters";

const STATUTS: Record<Situation["statut"], string> = {
  BROUILLON: "Brouillon",
  SOUMISE: "À valider",
  VALIDEE: "Validée",
  A_CORRIGER: "À corriger",
  REFUSEE: "Refusée",
};

function statusClass(status: Situation["statut"]) {
  if (status === "VALIDEE") return "bg-emerald-50 text-emerald-800";
  if (status === "SOUMISE") return "bg-blue-50 text-blue-800";
  if (status === "A_CORRIGER") return "bg-amber-50 text-amber-800";
  if (status === "REFUSEE") return "bg-red-50 text-red-800";
  return "bg-[#ECEBE5] text-[#41443D]";
}

function paymentStatusClass(facture: NonNullable<Situation["facture"]>) {
  if (facture.statut === "ANNULEE") {
    return { label: "Annulée", className: "bg-red-50 text-red-800" };
  }
  if (
    facture.statut === "ENCAISSEE" ||
    (facture.montantNetAPayer > 0 &&
      facture.montantEncaisse >= facture.montantNetAPayer)
  ) {
    return { label: "Encaissée", className: "bg-emerald-50 text-emerald-800" };
  }
  if (facture.statut === "EN_RETARD") {
    return { label: "En retard", className: "bg-red-50 text-red-800" };
  }
  if (
    facture.statut === "PARTIELLEMENT_ENCAISSEE" ||
    facture.montantEncaisse > 0
  ) {
    return {
      label: "Partiellement encaissée",
      className: "bg-blue-50 text-blue-800",
    };
  }
  if (facture.statut === "ENVOYEE") {
    return { label: "À encaisser", className: "bg-amber-50 text-amber-900" };
  }
  if (facture.statut === "ETABLIE") {
    return { label: "À envoyer", className: "bg-[#ECEBE5] text-[#41443D]" };
  }
  return { label: "Brouillon", className: "bg-[#ECEBE5] text-[#41443D]" };
}

export function SituationHistory({
  situations,
}: {
  situations: Situation[];
}) {
  if (situations.length === 0) return null;

  return (
    <section aria-labelledby="situation-history-title">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2
            id="situation-history-title"
            className="text-base font-medium tracking-[-0.025em] text-[#252823]"
          >
            Historique
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Chaque période conserve son cumul enregistré ; la retenue de garantie est suivie séparément.
          </p>
        </div>
        <span className="shrink-0 font-mono text-[10px] text-[#74766E]">
          {situations.length} période{situations.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="space-y-2">
        {situations.map((situation) => {
          const facture = situation.facture;
          const paiement = facture ? paymentStatusClass(facture) : null;
          const resteAPayer = facture
            ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
            : 0;

          return (
            <details
              key={situation.id}
              className="group rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
            >
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#D86E3B] [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="font-medium capitalize text-[#252823]">
                    {formatMonth(situation.periode)}
                  </span>
                  <span
                    className={`rounded-[4px] px-2 py-0.5 text-xs font-semibold ${statusClass(situation.statut)}`}
                  >
                    {STATUTS[situation.statut]}
                  </span>
                  {paiement && (
                    <span
                      className={`rounded-[4px] px-2 py-0.5 text-xs font-semibold ${paiement.className}`}
                    >
                      {paiement.label}
                    </span>
                  )}
                  {facture && (
                    <span className="text-xs text-[#74766E]">
                      Facture {facture.numero ?? "établie"}
                    </span>
                  )}
                </span>
                <span className="text-sm font-semibold tabular-nums text-[#252823]">
                  {formatEuro(situation.montantFacturableHT)} HT
                </span>
              </summary>
              <div className="border-t border-[#DEDED6] px-4 pb-4 pt-3">
                {situation.motifCorrection && (
                  <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    Motif de correction : {situation.motifCorrection}
                  </p>
                )}
                {situation.commentaire && (
                  <p className="mb-3 text-sm text-[#41443D]">
                    {situation.commentaire}
                  </p>
                )}
                {facture && (
                  <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#74766E]">
                    <span>
                      Facture {facture.numero ?? "sans numéro"} ·{" "}
                      {facture.statut === "ANNULEE"
                        ? "facture annulée"
                        : `${formatEuro(facture.montantEncaisse)} encaissé · ${formatEuro(resteAPayer)} restant`}
                    </span>
                    <Link
                      href={`/dashboard/factures/${facture.id}?periode=${situation.periode.slice(0, 7)}`}
                      className="font-medium text-[#B65326] underline underline-offset-2 hover:text-[#252823]"
                    >
                      Voir la facture
                    </Link>
                  </p>
                )}
                <div className="overflow-x-auto rounded-md border border-[#DEDED6]">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="bg-[#F6F5F1] text-[#74766E]">
                      <tr>
                        <th className="px-3 py-2 font-medium">Tâche</th>
                        <th className="px-3 py-2 text-right font-medium">
                          Cumul de la situation
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          Évolution
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          Facturable HT
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEDED6]">
                      {situation.lignes.map((ligne) => (
                        <tr key={ligne.id} className="text-[#41443D]">
                          <td className="px-3 py-2 font-medium text-[#252823]">
                            {ligne.tache.libelle}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {ligne.avancementCumule.toLocaleString("fr-FR")} %
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            +{ligne.avancementMois.toLocaleString("fr-FR")} %
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {formatEuro(ligne.montantFacturableHT)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-[#74766E]">
                  Mise à jour le{" "}
                  {formatDate(situation.validatedAt ?? situation.submittedAt)}
                </p>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
