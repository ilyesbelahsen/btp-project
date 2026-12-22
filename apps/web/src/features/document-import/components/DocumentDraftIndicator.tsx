"use client";

import type { DocumentDraftField } from "@/features/document-import/schemas";

export function DocumentDraftStatus({
  state,
}: {
  state: DocumentDraftField<unknown>["state"];
}) {
  const label = {
    TROUVE: "Trouvé",
    AMBIGU: "À vérifier",
    ABSENT: "Absent",
  }[state];
  const className = {
    TROUVE: "text-emerald-700",
    AMBIGU: "text-amber-700",
    ABSENT: "text-stone-500",
  }[state];

  return <span className={`text-xs ${className}`}>{label}</span>;
}

export function DocumentDraftIndicator<T>({
  field,
}: {
  field: DocumentDraftField<T>;
}) {
  return <DocumentDraftStatus state={field.state} />;
}
