import { useOuvrierDetail } from "@/features/ouvriers/hooks/useOuvriers";
import { OuvrierDetailError } from "@/features/ouvriers/components/OuvrierDetailError";
import { OuvrierDetailHeader } from "@/features/ouvriers/components/OuvrierDetailHeader";
import { OuvrierDetailSkeleton } from "@/features/ouvriers/components/OuvrierDetailSkeleton";
import { OuvrierAdministrativeInfo } from "@/features/ouvriers/components/OuvrierAdministrativeInfo";

type OuvrierDetailPageProps = {
  ouvrierID: string;
  inDialog?: boolean;
};

export function OuvrierDetailPage({
  ouvrierID,
  inDialog = false,
}: OuvrierDetailPageProps) {
  const { data: ouvrier, isLoading, isError } = useOuvrierDetail(ouvrierID);

  if (isLoading) return <OuvrierDetailSkeleton />;
  if (isError || !ouvrier) return <OuvrierDetailError />;

  return (
    <div
      className={
        inDialog ? "space-y-6" : "mx-auto max-w-5xl space-y-8 p-4 sm:p-6 lg:p-8"
      }
    >
      <OuvrierDetailHeader ouvrier={ouvrier} showBackLink={!inDialog} />
      <OuvrierAdministrativeInfo ouvrier={ouvrier} />
    </div>
  );
}
