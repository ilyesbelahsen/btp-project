export function ChantierSyntheseSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-[#DEDED6] border-l-4 border-l-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="h-4 w-48 rounded bg-[#EAE9E3]" />
          <div className="h-1.5 w-full rounded-sm bg-[#EAE9E3]" />
        </div>
        <div className="space-y-1">
          <div className="h-6 w-20 rounded bg-[#EAE9E3]" />
          <div className="h-3 w-16 rounded bg-[#EAE9E3]" />
        </div>
      </div>
    </div>
  );
}
