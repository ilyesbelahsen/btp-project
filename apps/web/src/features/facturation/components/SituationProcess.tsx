import { Check } from "lucide-react";
import type { Situation } from "@/features/facturation/types";
import { formatEuro } from "@/features/facturation/components/situation-formatters";

type Etape = {
  label: string;
  detail: string;
  state: "complete" | "active" | "upcoming";
};

function createSteps(situation: Situation | undefined): Etape[] {
  const status = situation?.statut;
  const facture = situation?.facture;
  const isEditing = !situation || status === "BROUILLON" || status === "A_CORRIGER";
  const isValidated = status === "VALIDEE";
  const invoiceSent = Boolean(
    facture &&
      ["ENVOYEE", "PARTIELLEMENT_ENCAISSEE", "ENCAISSEE", "EN_RETARD"].includes(
        facture.statut,
      ),
  );
  const isPaid = Boolean(
    facture &&
      (facture.statut === "ENCAISSEE" ||
        (facture.montantNetAPayer > 0 &&
          facture.montantEncaisse >= facture.montantNetAPayer)),
  );
  const situationDetail = !situation
    ? "À préparer"
    : status === "BROUILLON"
      ? "Brouillon enregistré"
      : status === "A_CORRIGER"
        ? "Modifications attendues"
        : "Avancement transmis";
  const validationDetail =
    status === "SOUMISE"
      ? "En attente de décision"
      : isValidated
        ? "Validée"
        : status === "REFUSEE"
          ? "Refusée"
          : "Après la saisie";
  const invoiceDetail = !facture
    ? isValidated
      ? "À établir"
      : "Après validation"
    : invoiceSent
      ? "Envoyée au client"
      : facture.statut === "ANNULEE"
        ? "Annulée"
        : `Établie · ${formatEuro(facture.montantNetAPayer)}`;
  const paymentDetail = facture?.statut === "ANNULEE"
    ? "Facture annulée"
    : !invoiceSent
      ? "Après l’envoi"
    : isPaid
      ? "Solde encaissé"
      : `${formatEuro(
          Math.max(0, (facture?.montantNetAPayer ?? 0) -
            (facture?.montantEncaisse ?? 0)),
        )} restant`;

  return [
    {
      label: "Avancement",
      detail: situationDetail,
      state: isEditing ? "active" : "complete",
    },
    {
      label: "Validation",
      detail: validationDetail,
      state: isValidated
        ? "complete"
        : status === "SOUMISE"
          ? "active"
          : "upcoming",
    },
    {
      label: "Facture",
      detail: invoiceDetail,
      state: facture
        ? facture.statut === "ANNULEE"
          ? "upcoming"
          : invoiceSent
            ? "complete"
            : isValidated
              ? "active"
              : "upcoming"
        : "upcoming",
    },
    {
      label: "Encaissement",
      detail: paymentDetail,
      state: isPaid ? "complete" : invoiceSent ? "active" : "upcoming",
    },
  ];
}

export function SituationProcess({
  situation,
}: {
  situation: Situation | undefined;
}) {
  const steps = createSteps(situation);

  return (
    <ol
      aria-label="Étapes de la situation et de sa facturation"
      className="grid overflow-hidden rounded-lg border border-[#DEDED6] bg-[#FFFEFA] sm:grid-cols-2 lg:grid-cols-4"
    >
      {steps.map((step, index) => (
        <li
          key={step.label}
          className={`flex min-h-20 items-start gap-3 px-4 py-3 ${
            index > 0 ? "border-t border-[#DEDED6] sm:border-l sm:border-t-0" : ""
          }`}
        >
          <span
            aria-hidden="true"
            className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${
              step.state === "complete"
                ? "bg-emerald-100 text-emerald-800"
                : step.state === "active"
                  ? "bg-[#F5EDE7] text-[#B65326]"
                  : "bg-[#ECEBE5] text-[#74766E]"
            }`}
          >
            {step.state === "complete" ? <Check className="size-3.5" /> : index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#252823]">{step.label}</p>
            <p className="mt-0.5 text-xs leading-5 text-[#74766E]">
              {step.detail}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
