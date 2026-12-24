import { FournisseurDetailPage } from "@/features/fournisseur/components/FournisseurDetailPage";
import {
  getReportingReturnHref,
  type ReportingSearchParams,
} from "@/features/rapport/reporting-navigation";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<ReportingSearchParams>;
}

export default async function FournisseurDetailRoute({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return (
    <FournisseurDetailPage
      id={id}
      returnToReporting={getReportingReturnHref(query)}
    />
  );
}
