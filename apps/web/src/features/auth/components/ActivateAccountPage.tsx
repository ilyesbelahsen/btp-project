"use client";

import { HardHat, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { ActivateAccountForm } from "@/features/auth/components/ActivateAccountForm";

export function ActivateAccountPage({ token }: { token: string }) {
  useEffect(() => {
    if (!token) return;
    window.history.replaceState({}, "", window.location.pathname);
  }, [token]);

  return (
    <div className="grid min-h-screen bg-[#F6F5F1] lg:grid-cols-[0.9fr_1.1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#252823] p-12 text-[#FFFEFA] lg:flex">
        <div className="absolute inset-y-0 right-0 w-1 bg-[#D86E3B]" />
        <div className="flex items-center gap-3">
          <div className="relative rounded-[8px_8px_8px_2px] bg-[#D86E3B] p-2.5 text-[#252823]">
            <HardHat className="size-6" />
          </div>
          <span className="relative text-lg font-bold tracking-tight">
            BTP Manager
          </span>
        </div>
        <div className="relative max-w-md space-y-4">
          <ShieldCheck className="size-7 text-[#D98258]" />
          <h1 className="text-3xl font-medium tracking-tight">
            Votre accès professionnel, prêt en toute sécurité.
          </h1>
          <p className="text-sm leading-6 text-[#C1C1BA]">
            Choisissez un mot de passe personnel pour rejoindre l’espace de
            votre entreprise.
          </p>
        </div>
        <p className="relative text-xs text-[#C1C1BA]">
          Plateforme de gestion BTP
        </p>
      </div>

      <div className="flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-16">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex flex-col items-center gap-3 lg:hidden">
            <div className="rounded-[8px_8px_8px_2px] bg-[#252823] p-3 text-[#FFFEFA]">
              <HardHat className="size-7" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#252823]">
              BTP Manager
            </h1>
          </div>
          <div className="space-y-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]">
              Invitation d’entreprise
            </p>
            <h2 className="text-[clamp(1.75rem,4vw,2.25rem)] font-medium tracking-[-0.045em] text-[#252823]">
              Activer mon compte
            </h2>
            <p className="text-sm leading-6 text-[#41443D]">
              {token
                ? "Créez un mot de passe personnel pour finaliser votre accès."
                : "Le lien d’invitation ne contient pas de jeton valide."}
            </p>
          </div>
          <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-5 sm:p-6">
            {token ? (
              <ActivateAccountForm token={token} />
            ) : (
              <div role="alert" className="text-sm text-red-700">
                Demandez une nouvelle invitation au responsable de votre
                entreprise.
              </div>
            )}
          </div>
          <p className="text-center text-xs text-[#74766E]">
            <Link
              href="/login"
              className="font-medium text-[#A94D2A] hover:underline"
            >
              Retour à la connexion
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
