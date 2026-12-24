"use client";

import { Mail } from "lucide-react";
import type { AuthUser } from "@/features/auth/types";

const SUPPORT_EMAIL = "support@btp-manager.fr";

function supportRequestHref(
  companyName: string | undefined,
  requester: AuthUser | null,
) {
  const company = companyName?.trim() || "mon entreprise";
  const requesterName = `${requester?.firstName ?? ""} ${requester?.lastName ?? ""}`.trim();
  const subject = `Demande d’ajout d’un compte — ${company}`;
  const body = [
    "Bonjour,",
    "",
    `Je vous contacte au nom de ${company} afin de solliciter la création d’un compte supplémentaire sur notre espace BTP Manager.`,
    "",
    "Informations sur le compte souhaité :",
    "- Rôle : [à préciser]",
    "- Nom et prénom : [à préciser]",
    "- Adresse e-mail à inviter : [à préciser]",
    "",
    "Pourriez-vous m’indiquer les modalités de création et, le cas échéant, l’incidence sur notre forfait avant activation ?",
    "",
    "Je vous remercie pour votre accompagnement.",
    "",
    "Bien cordialement,",
    requesterName || "[Votre nom et prénom]",
    requester?.email ?? "[Votre adresse e-mail]",
  ].join("\n");
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function AccessSupportRequest({
  companyName,
  requester,
}: {
  companyName: string | undefined;
  requester: AuthUser | null;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-[#E8C6B3] bg-[#F9F1EC] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div>
        <p className="text-sm font-semibold text-[#432D22]">
          Besoin d’un compte supplémentaire ?
        </p>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#6D5143]">
          Notre équipe support peut vous accompagner pour ajouter un accès ou
          faire évoluer les capacités de votre forfait.
        </p>
      </div>
      <a
        href={supportRequestHref(companyName, requester)}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-[4px] bg-[#252823] px-4 text-sm font-semibold text-[#FFFEFA] transition-colors hover:bg-[#41443D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
      >
        <Mail className="size-4" />
        Contacter le support
      </a>
    </section>
  );
}
