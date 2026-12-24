"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  HardHat,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { invitationService } from "@/features/auth/services/invitation.service";

const passwordField = z
  .string()
  .min(12, "Le mot de passe doit contenir au moins 12 caractères.")
  .max(72, "Le mot de passe ne peut pas dépasser 72 caractères.")
  .refine(
    (password) => new TextEncoder().encode(password).length <= 72,
    "Le mot de passe ne peut pas dépasser 72 octets.",
  );

const ActivationSchema = z
  .object({
    password: passwordField,
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    message: "Les deux mots de passe doivent être identiques.",
    path: ["confirmation"],
  });

type ActivationForm = z.infer<typeof ActivationSchema>;

function ActivationFormView({ token }: { token: string }) {
  const mutation = useMutation({
    mutationFn: (password: string) => invitationService.accept(token, password),
  });
  const form = useForm<ActivationForm>({
    resolver: zodResolver(ActivationSchema),
    defaultValues: { password: "", confirmation: "" },
  });

  if (mutation.isSuccess) {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Votre compte est activé</p>
            <p className="mt-1 leading-6">
              Vous pouvez maintenant vous connecter avec votre adresse e-mail.
            </p>
          </div>
        </div>
        <Button
          asChild
          className="h-11 w-full rounded-[4px] bg-[#B6532F] text-[#FFFEFA] hover:bg-[#252823]"
        >
          <Link href="/login">Aller à la connexion</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={form.handleSubmit(({ password }) => mutation.mutate(password))}
    >
      {mutation.isError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>
            Ce lien est invalide, expiré ou déjà utilisé. Demandez une nouvelle
            invitation au responsable de votre entreprise.
          </span>
        </div>
      ) : null}
      <div className="space-y-1.5">
        <Label
          htmlFor="password"
          className="text-sm font-medium text-[#41443D]"
        >
          Nouveau mot de passe
        </Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!form.formState.errors.password}
          className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:border-[#B6532F] focus-visible:ring-[#B6532F]/30"
          {...form.register("password")}
        />
        <p className="text-xs text-[#74766E]">12 caractères minimum.</p>
        {form.formState.errors.password ? (
          <p className="text-xs text-destructive">
            {form.formState.errors.password.message}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label
          htmlFor="confirmation"
          className="text-sm font-medium text-[#41443D]"
        >
          Confirmer le mot de passe
        </Label>
        <Input
          id="confirmation"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!form.formState.errors.confirmation}
          className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:border-[#B6532F] focus-visible:ring-[#B6532F]/30"
          {...form.register("confirmation")}
        />
        {form.formState.errors.confirmation ? (
          <p className="text-xs text-destructive">
            {form.formState.errors.confirmation.message}
          </p>
        ) : null}
      </div>
      <Button
        type="submit"
        className="h-11 w-full rounded-[4px] bg-[#B6532F] text-[#FFFEFA] hover:bg-[#252823]"
        disabled={mutation.isPending}
      >
        {mutation.isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Activation…
          </>
        ) : (
          "Activer mon compte"
        )}
      </Button>
    </form>
  );
}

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
              <ActivationFormView token={token} />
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
