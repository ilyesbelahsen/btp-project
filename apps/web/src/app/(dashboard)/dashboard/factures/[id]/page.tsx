import { FactureDetailPage } from "@/features/facturation/components/FactureDetailPage";
import {
  getReportingReturnHref,
  type ReportingSearchParams,
} from "@/features/rapport/reporting-navigation";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<
    ReportingSearchParams & { periode?: string | string[] }
  >;
}

export default async function FactureDetailRoute({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { periode } = query;
  const returnPeriod = Array.isArray(periode) ? periode[0] : periode;
  return (
    <FactureDetailPage
      factureId={id}
      returnPeriod={returnPeriod}
      returnToReporting={getReportingReturnHref(query)}
    />
  );
}
