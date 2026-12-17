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
  onClose,
  children,
}: {
  title: string;
  description: string;
  size?: keyof typeof SIZE_CLASSES;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();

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
        className="absolute inset-0 cursor-default bg-stone-950/45"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-stone-50 shadow-2xl ${SIZE_CLASSES[size]}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-stone-200 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2
              id={titleId}
              className="text-xl font-semibold tracking-tight text-stone-950"
            >
              {title}
            </h2>
            <p className="mt-1 text-sm text-stone-500">{description}</p>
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
