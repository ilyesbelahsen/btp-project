"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateFournisseurForm } from "@/features/fournisseur/components/CreateFournisseurForm";

export function CreateFournisseurPage() {
  const router = useRouter();

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-7">
          <PageHeader
            eyebrow="Répertoire de l'entreprise"
            title="Nouveau contact"
            description="Fournisseur ou sous-traitant"
            leading={
              <Link href="/dashboard/contacts" aria-label="Retour aux contacts">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-stone-500 hover:bg-orange-50 hover:text-orange-800"
                >
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </Button>
              </Link>
            }
          />
        </div>
        <CreateFournisseurForm
          onCreated={() => router.push("/dashboard/contacts")}
        />
      </div>
    </div>
  );
}
