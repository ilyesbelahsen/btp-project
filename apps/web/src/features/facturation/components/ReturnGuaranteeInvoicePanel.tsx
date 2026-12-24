"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { Send, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Facture } from "@/features/facturation/types";
import { formatEuro } from "@/features/facturation/components/situation-formatters";

const INVOICE_STATUS: Record<string, string> = {
  BROUILLON: "Brouillon",
  ETABLIE: "Établie",
  ENVOYEE: "Envoyée au client",
  PARTIELLEMENT_ENCAISSEE: "Partiellement encaissée",
  ENCAISSEE: "Encaissée",
  EN_RETARD: "En retard",
  ANNULEE: "Annulée",
};

export function ReturnGuaranteeInvoicePanel({
  facture,
  period,
  canManage,
  canRecordPayment,
  remaining,
  isPending,
  dateEnvoi,
  dateEncaissement,
  montantEncaissement,
  onDateEnvoiChange,
  onDateEncaissementChange,
  onMontantEncaissementChange,
  onSend,
  onPayment,
}: {
  facture: Facture;
  period: string;
  canManage: boolean;
  canRecordPayment: boolean;
  remaining: number;
  isPending: boolean;
  dateEnvoi: string;
  dateEncaissement: string;
  montantEncaissement: string;
  onDateEnvoiChange: (value: string) => void;
  onDateEncaissementChange: (value: string) => void;
  onMontantEncaissementChange: (value: string) => void;
  onSend: (event: FormEvent<HTMLFormElement>) => void;
  onPayment: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-[#252823]">
          Facture de restitution · {INVOICE_STATUS[facture.statut]}
        </p>
        <Link
          href={`/dashboard/factures/${facture.id}?periode=${period.slice(0, 7)}`}
          className="text-xs font-medium text-[#B65326] underline underline-offset-2 hover:text-[#252823]"
        >
          Voir la facture
        </Link>
      </div>
      <p className="mt-1 text-xs text-[#74766E]">
        {formatEuro(facture.montantNetAPayer)} à régler ·{" "}
        {formatEuro(facture.montantEncaisse)} encaissé
      </p>

      {canManage && ["BROUILLON", "ETABLIE"].includes(facture.statut) && (
        <form
          onSubmit={onSend}
          className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
            Date d’envoi *
            <Input
              type="date"
              value={dateEnvoi}
              onChange={(event) => onDateEnvoiChange(event.target.value)}
              required
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            variant="outline"
            className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
            disabled={isPending || !dateEnvoi}
          >
            <Send aria-hidden="true" />
            Marquer envoyée
          </Button>
        </form>
      )}

      {canManage && canRecordPayment && (
        <form
          onSubmit={onPayment}
          className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
            Montant encaissé (€) *
            <Input
              type="number"
              min="0.01"
              max={remaining}
              step="0.01"
              value={montantEncaissement}
              onChange={(event) =>
                onMontantEncaissementChange(event.target.value)
              }
              placeholder={remaining.toFixed(2)}
              required
              className="w-40 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
            Date *
            <Input
              type="date"
              value={dateEncaissement}
              onChange={(event) => onDateEncaissementChange(event.target.value)}
              required
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            variant="outline"
            className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
            disabled={
              isPending ||
              !dateEncaissement ||
              !montantEncaissement ||
              Number(montantEncaissement) > remaining
            }
          >
            <Wallet aria-hidden="true" />
            Enregistrer l’encaissement
          </Button>
          <p className="w-full text-xs text-[#74766E]">
            Reste à encaisser : {formatEuro(remaining)}
          </p>
        </form>
      )}
    </div>
  );
}
