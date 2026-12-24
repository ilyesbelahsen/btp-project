"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { invitationService } from "@/features/auth/services/invitation.service";
import {
  ActivationSchema,
  type ActivationFormData,
} from "@/features/auth/schemas/activation.schema";

export function ActivateAccountForm({ token }: { token: string }) {
  const mutation = useMutation({
    mutationFn: (password: string) => invitationService.accept(token, password),
  });
  const form = useForm<ActivationFormData>({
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
      {mutation.isError && (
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
      )}
      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-sm font-medium text-[#41443D]">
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
        {form.formState.errors.password && (
          <p className="text-xs text-destructive">
            {form.formState.errors.password.message}
          </p>
        )}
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
        {form.formState.errors.confirmation && (
          <p className="text-xs text-destructive">
            {form.formState.errors.confirmation.message}
          </p>
        )}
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
