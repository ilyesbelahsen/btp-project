import { AlertCircle, Euro, Heart, MapPin, Phone, Shield } from "lucide-react";
import type { ElementType } from "react";
import type { OuvrierDetail } from "@/features/ouvriers/types";

type OuvrierAdministrativeInfoProps = {
  ouvrier: OuvrierDetail;
  inDialog?: boolean;
};

type InfoRowProps = {
  icon: ElementType;
  label: string;
  value: string | null | undefined;
};

function InfoRow({
  icon: Icon,
  label,
  value,
  inDialog = false,
}: InfoRowProps & { inDialog?: boolean }) {
  if (!value) return null;

  return (
    <div className="flex items-start gap-3 py-2">
      <Icon
        className={`mt-0.5 h-4 w-4 shrink-0 ${
          inDialog ? "text-[#74766E]" : "text-muted-foreground"
        }`}
      />
      <div>
        <p
          className={`text-xs ${
            inDialog ? "text-[#74766E]" : "text-muted-foreground"
          }`}
        >
          {label}
        </p>
        <p
          className={`text-sm font-medium ${
            inDialog ? "text-[#252823]" : ""
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

export function OuvrierAdministrativeInfo({
  ouvrier,
  inDialog = false,
}: OuvrierAdministrativeInfoProps) {
  return (
    <section>
      <h2
        className={
          inDialog
            ? "mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]"
            : "mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500"
        }
      >
        Informations administratives
      </h2>
      <div
        className={
          inDialog
            ? "divide-y divide-[#DEDED6] rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4"
            : "divide-y rounded-xl border border-stone-200 bg-white px-4 shadow-sm"
        }
      >
        <InfoRow
          icon={Phone}
          label="Téléphone"
          value={ouvrier.phone}
          inDialog={inDialog}
        />
        <InfoRow
          icon={MapPin}
          label="Adresse"
          value={ouvrier.address}
          inDialog={inDialog}
        />
        <InfoRow
          icon={Shield}
          label="N° carte vitale"
          value={ouvrier.numeroCv}
          inDialog={inDialog}
        />
        <InfoRow
          icon={Heart}
          label="Mutuelle"
          value={ouvrier.mutuelle}
          inDialog={inDialog}
        />
        <InfoRow
          icon={AlertCircle}
          label="Contact d'urgence"
          value={ouvrier.contactUrgence}
          inDialog={inDialog}
        />
        <InfoRow
          icon={Euro}
          label="Taux horaire"
          value={
            ouvrier.tauxHoraire !== null ? `${ouvrier.tauxHoraire} €/h` : null
          }
          inDialog={inDialog}
        />
      </div>
    </section>
  );
}
