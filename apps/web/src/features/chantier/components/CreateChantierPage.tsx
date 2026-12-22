import { CreateChantierForm } from "@/features/chantier/components/CreateChantierForm";
import { PageHeader } from "@/components/shared/PageHeader";

export function CreateChantierPage() {
  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-7">
          <PageHeader
            eyebrow="Création opérationnelle"
            title="Nouveau chantier"
            description="Renseignez les informations du chantier"
          />
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <CreateChantierForm />
        </div>
      </div>
    </div>
  );
}
