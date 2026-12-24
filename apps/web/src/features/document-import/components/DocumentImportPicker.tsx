"use client";

import type { RefObject } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DocumentImportPicker({
  inputRef,
  allowMultiple,
  disabled,
  isPending,
  fileNames,
  onFiles,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  allowMultiple: boolean;
  disabled: boolean;
  isPending: boolean;
  fileNames: string[];
  onFiles: (files: File[]) => void;
}) {
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple={allowMultiple}
        accept=".pdf,.xlsx,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        className="sr-only"
        aria-label={
          allowMultiple
            ? "Choisir plusieurs fichiers PDF ou Excel"
            : "Choisir un fichier PDF ou Excel"
        }
        disabled={disabled}
        onChange={(event) => {
          onFiles(Array.from(event.currentTarget.files ?? []));
          event.currentTarget.value = "";
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="default"
          className="ai-document-button h-11 gap-2 px-4 text-white shadow-md"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          <Sparkles aria-hidden="true" className="size-4" />
          <span>
            {isPending
              ? "Analyse en cours…"
              : allowMultiple
                ? "Choisir des documents"
                : "Choisir un document"}
          </span>
          <span className="ai-document-button__badge">IA</span>
        </Button>
        {fileNames.length > 0 && (
          <span className="max-w-full truncate text-xs text-stone-600">
            {fileNames.join(", ")}
          </span>
        )}
      </div>
    </>
  );
}
