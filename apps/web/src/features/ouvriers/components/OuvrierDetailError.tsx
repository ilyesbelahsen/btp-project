import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function OuvrierDetailError({ inDialog = false }: { inDialog?: boolean }) {
  return (
    <div className={inDialog ? "space-y-3" : "p-4 sm:p-6"}>
      <Link href="/dashboard/ouvriers">
        <Button
          variant="ghost"
          size="sm"
          className={`gap-1.5 ${
            inDialog ? "text-[#41443D] hover:bg-[#EAE9E3]" : "mb-4"
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
      </Link>
      <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Impossible de charger la fiche de cet ouvrier.
      </p>
    </div>
  );
}
