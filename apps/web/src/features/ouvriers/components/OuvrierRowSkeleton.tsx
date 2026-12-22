export function OuvrierRowSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-3 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4 py-3.5 motion-reduce:animate-none">
      <div className="h-10 w-10 shrink-0 rounded-md bg-[#EAE9E3]" />
      <div className="flex-1 space-y-1.5">
        <div className="h-4 w-36 rounded bg-[#EAE9E3]" />
        <div className="h-3 w-24 rounded bg-[#EAE9E3]" />
      </div>
    </div>
  );
}
