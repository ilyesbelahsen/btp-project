import { DepensesPage } from "@/features/depense/components/DepensesPage";
import {
  getReportingReturnHref,
  type ReportingSearchParams,
} from "@/features/rapport/reporting-navigation";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<ReportingSearchParams>;
}

export default async function ChantierDepensesPage({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return (
    <DepensesPage
      chantierId={id}
      returnToReporting={getReportingReturnHref(query)}
    />
  );
}
