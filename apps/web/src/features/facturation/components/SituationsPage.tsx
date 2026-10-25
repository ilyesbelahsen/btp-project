"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import { SituationsSection } from "@/features/facturation/components/SituationsSection";

export function SituationsPage({ chantierId }: { chantierId: string }) {
  const { data: chantiers } = useChantiers();
  const chantierName =
    chantiers?.find((chantier) => chantier.id === chantierId)?.name ??
    chantierId;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex items-center gap-3 border-b border-stone-200 pb-5">
          <Link href="/dashboard/chantiers">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-stone-500 hover:bg-orange-50 hover:text-orange-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">
              Suivi contractuel
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-950">
              Situations de travaux
            </h1>
            <p className="text-sm text-stone-500">{chantierName}</p>
          </div>
        </div>
        <SituationsSection chantierId={chantierId} />
      </div>
    </div>
  );
}
