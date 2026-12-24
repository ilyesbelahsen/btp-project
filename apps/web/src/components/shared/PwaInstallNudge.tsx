"use client";

import { ArrowUpRight, HardHat, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";

type DeferredInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
};

const DISMISSED_KEY = "btp-pwa-install-nudge-dismissed";

function isDeferredInstallPromptEvent(
  event: Event,
): event is DeferredInstallPromptEvent {
  const prompt = Reflect.get(event, "prompt");
  const userChoice = Reflect.get(event, "userChoice");

  return (
    typeof prompt === "function" &&
    userChoice !== null &&
    typeof userChoice === "object" &&
    typeof Reflect.get(userChoice, "then") === "function"
  );
}

export function PwaInstallNudge() {
  const [isVisible, setIsVisible] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<DeferredInstallPromptEvent | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isPrompting, setIsPrompting] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    try {
      if (window.sessionStorage.getItem(DISMISSED_KEY) === "true") return;
    } catch (error) {
      console.warn("Impossible de mémoriser la fermeture du conseil PWA.", error);
    }

    const showTimer = window.setTimeout(() => setIsVisible(true), 1600);
    const handleBeforeInstallPrompt = (event: Event) => {
      if (!isDeferredInstallPromptEvent(event)) return;
      event.preventDefault();
      setInstallPrompt(event);
      setIsVisible(true);
    };
    const handleAppInstalled = () => setIsVisible(false);

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.clearTimeout(showTimer);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  function dismiss() {
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, "true");
    } catch (error) {
      console.warn("Impossible de mémoriser la fermeture du conseil PWA.", error);
    }
    setIsVisible(false);
  }

  async function handleInstallAction() {
    if (!installPrompt) {
      setShowInstructions((visible) => !visible);
      return;
    }

    setIsPrompting(true);
    setInstallError(null);

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (outcome === "accepted") {
        setIsVisible(false);
      } else {
        setShowInstructions(true);
      }
    } catch (error) {
      console.error("Impossible d’ouvrir l’invitation d’installation PWA.", error);
      setInstallError(
        "L’invite n’a pas pu s’ouvrir. Utilisez le menu de votre navigateur pour installer l’application.",
      );
      setShowInstructions(true);
      setInstallPrompt(null);
    } finally {
      setIsPrompting(false);
    }
  }

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Installer BTP Manager sur le bureau"
      className="pwa-install-nudge-enter fixed bottom-4 right-4 z-[70] w-[calc(100vw-2rem)] max-w-[390px] sm:bottom-6 sm:right-6"
    >
      <div
        aria-hidden="true"
        className="mb-2 flex items-center justify-end gap-1.5 pr-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#74766E]"
      >
        <span>Regardez en haut à droite</span>
        <ArrowUpRight className="pwa-install-nudge-arrow size-4 text-[#D86E3B]" />
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#252823] p-5 text-[#FFFEFA] shadow-[0_24px_70px_-20px_rgba(37,40,35,0.65)]">
        <div
          aria-hidden="true"
          className="pwa-install-nudge-glow pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-[#D86E3B]/25 blur-3xl"
        />
        <button
          type="button"
          aria-label="Fermer le conseil d’installation"
          className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EAA47E]"
          onClick={dismiss}
        >
          <X className="size-4" />
        </button>

        <div className="relative">
          <div className="mb-4 flex items-center gap-3">
            <div className="relative grid size-12 shrink-0 place-items-center rounded-xl bg-[#FFFEFA] text-[#252823] shadow-[0_0_0_5px_rgba(216,110,59,0.15)]">
              <HardHat className="size-6" />
              <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#D86E3B] text-white">
                <Sparkles className="size-3" />
              </span>
            </div>
            <div className="min-w-0">
              <span className="mb-1 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#EAA47E]">
                Application de bureau
              </span>
              <h2 className="text-[17px] font-semibold leading-tight tracking-[-0.03em]">
                BTP Manager, en un clic.
              </h2>
            </div>
          </div>

          <p className="mb-4 max-w-[32ch] text-[13px] leading-relaxed text-white/70">
            Retrouvez vos chantiers dans une fenêtre dédiée, sans vous perdre
            parmi les onglets.
          </p>

          <button
            type="button"
            aria-expanded={showInstructions}
            aria-controls="pwa-install-instructions"
            className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-[#D86E3B] px-4 py-2.5 text-left text-sm font-bold text-white shadow-lg shadow-black/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#C55D31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFEFA] disabled:cursor-wait disabled:opacity-70"
            disabled={isPrompting}
            onClick={() => void handleInstallAction()}
          >
            <span>
              {isPrompting
                ? "Ouverture de l’installation…"
                : installPrompt
                  ? "Installer maintenant"
                  : showInstructions
                    ? "Masquer les instructions"
                    : "Où l’installer ?"}
            </span>
            <ArrowUpRight className="size-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>

          {showInstructions && (
            <p
              id="pwa-install-instructions"
              aria-live="polite"
              className="mt-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs leading-relaxed text-white/75"
            >
              Dans Chrome ou Edge, cliquez sur l’icône d’installation en haut à
              droite. Sinon, ouvrez le menu du navigateur et choisissez
              « Installer BTP Manager ».
            </p>
          )}

          {installError && (
            <p role="alert" className="mt-3 text-xs leading-relaxed text-[#F3B698]">
              {installError}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
