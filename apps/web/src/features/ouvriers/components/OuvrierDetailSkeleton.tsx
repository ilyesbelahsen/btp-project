export function OuvrierDetailSkeleton({ inDialog = false }: { inDialog?: boolean }) {
  return (
    <div
      className={
        inDialog ? "space-y-3" : "mx-auto max-w-5xl space-y-4 p-4 sm:p-6 lg:p-8"
      }
    >
      {[...Array(4)].map((_, index) => (
        <div
          key={index}
          className={`h-16 animate-pulse rounded-lg border motion-reduce:animate-none ${
            inDialog
              ? "border-[#DEDED6] bg-[#EAE9E3]"
              : "border-stone-200 bg-stone-100"
          }`}
        />
      ))}
    </div>
  );
}
