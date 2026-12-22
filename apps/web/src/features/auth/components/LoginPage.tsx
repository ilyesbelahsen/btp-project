import { HardHat } from "lucide-react";
import { LoginForm } from "./LoginForm";

export function LoginPage() {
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

        <blockquote className="relative max-w-md space-y-3">
          <div className="h-px w-10 bg-[#D86E3B]" />
          <p className="text-2xl font-medium leading-relaxed text-[#F6F5F1]">
            &ldquo;Gérez vos chantiers, validez les pointages et suivez votre
            rentabilité en temps réel.&rdquo;
          </p>
          <footer className="text-sm font-medium text-[#C1C1BA]">
            Plateforme de gestion BTP
          </footer>
        </blockquote>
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
              Espace professionnel
            </p>
            <h2 className="text-[clamp(1.75rem,4vw,2.25rem)] font-medium tracking-[-0.045em] text-[#252823]">
              Connexion
            </h2>
            <p className="text-sm leading-6 text-[#41443D]">
              Accédez à votre espace de gestion
            </p>
          </div>

          <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-5 sm:p-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
