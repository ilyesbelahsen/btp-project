"use client";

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

export function usePwaInstallNudge() {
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

  function dismiss(): void {
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, "true");
    } catch (error) {
      console.warn("Impossible de mémoriser la fermeture du conseil PWA.", error);
    }
    setIsVisible(false);
  }

  async function handleInstallAction(): Promise<void> {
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

  return {
    dismiss,
    handleInstallAction,
    installError,
    installPrompt,
    isPrompting,
    isVisible,
    showInstructions,
  };
}
