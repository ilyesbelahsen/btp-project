"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function FournisseurSearch({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  return (
    <div className="relative max-w-md">
      <label htmlFor="contact-domaine-search" className="sr-only">
        Rechercher par domaine ou fonction
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74766E]"
        />
        <Input
          id="contact-domaine-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Rechercher par domaine ou fonction…"
          className="h-11 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] pl-9 shadow-none focus-visible:ring-[#D86E3B]"
        />
      </div>
    </div>
  );
}
