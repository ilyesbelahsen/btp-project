"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateFournisseurForm } from "@/features/fournisseur/components/CreateFournisseurForm";

export function CreateFournisseurPage() {
  const router = useRouter();

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-7 flex items-center gap-3 border-b border-stone-200 pb-5">
          <Link href="/dashboard/contacts" aria-label="Retour aux contacts">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-stone-500 hover:bg-orange-50 hover:text-orange-800"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Button>
          </Link>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">
              Répertoire de l&apos;entreprise
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-950">
              Nouveau contact
            </h1>
            <p className="text-sm text-stone-500">
              Fournisseur ou sous-traitant
            </p>
          </div>
        </header>
        <CreateFournisseurForm
          onCreated={() => router.push("/dashboard/contacts")}
        />
      </div>
    </div>
  );
}
