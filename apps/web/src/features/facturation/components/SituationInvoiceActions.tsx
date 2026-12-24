"use client";

import type { FormEvent } from "react";
import { Send, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatEuro } from "@/features/facturation/components/situation-formatters";

export function SituationInvoiceActions({
  canManage,
  isUnsent,
  canReceivePayment,
  isPending,
  dateEnvoi,
  dateEncaissement,
  montantEncaissement,
  remaining,
  onDateEnvoiChange,
  onDateEncaissementChange,
  onMontantEncaissementChange,
  onSend,
  onPayment,
}: {
  canManage: boolean;
  isUnsent: boolean;
  canReceivePayment: boolean;
  isPending: boolean;
  dateEnvoi: string;
  dateEncaissement: string;
  montantEncaissement: string;
  remaining: number;
  onDateEnvoiChange: (value: string) => void;
  onDateEncaissementChange: (value: string) => void;
  onMontantEncaissementChange: (value: string) => void;
  onSend: (event: FormEvent<HTMLFormElement>) => void;
  onPayment: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <>
      {canManage && isUnsent && (
        <form
          onSubmit={onSend}
          className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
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
            className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
            disabled={isPending || !dateEnvoi}
          >
            <Send aria-hidden="true" />
            Marquer envoyée au client
          </Button>
        </form>
      )}
      {canManage && canReceivePayment && (
        <form
          onSubmit={onPayment}
          className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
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
            className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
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
    </>
  );
}
