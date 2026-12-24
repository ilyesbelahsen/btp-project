"use client";

import { useEffect, useId } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

const SIZE_CLASSES = {
  md: "max-w-2xl",
  lg: "max-w-3xl",
  xl: "max-w-4xl",
} as const;

export function EntityDialog({
  title,
  description,
  size = "lg",
  tone = "default",
  onClose,
  children,
}: {
  title: string;
  description: string;
  size?: keyof typeof SIZE_CLASSES;
  tone?: "default" | "paper";
  onClose: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Fermer la fenêtre"
        className="absolute inset-0 cursor-default bg-[#252823]/45"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        data-tone={tone}
        className={`relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-lg border border-[#DEDED6] bg-[#F6F5F1] shadow-[0_12px_34px_rgba(37,40,35,0.12)] ${SIZE_CLASSES[size]}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#DEDED6] bg-[#FFFEFA] px-5 py-4 sm:px-6">
          <div>
            <h2
              id={titleId}
              className="text-lg font-semibold tracking-tight text-[#252823]"
            >
              {title}
            </h2>
            <p id={descriptionId} className="mt-1 text-sm text-[#74766E]">
              {description}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            autoFocus
            aria-label="Fermer"
            onClick={onClose}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </header>
        <div className="overflow-y-auto p-4 sm:p-6">{children}</div>
      </section>
    </div>
  );
}
