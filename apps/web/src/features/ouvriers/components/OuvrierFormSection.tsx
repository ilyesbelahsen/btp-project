export function OuvrierFormSection({
  title,
  inDialog,
  children,
}: {
  title: string;
  inDialog: boolean;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="space-y-4">
      <legend
        className={
          inDialog
            ? "border-b border-[#DEDED6] pb-2 text-sm font-semibold text-[#252823]"
            : "border-b border-stone-200 pb-2 text-sm font-semibold text-stone-900"
        }
      >
        {title}
      </legend>
      {children}
    </fieldset>
  );
}
