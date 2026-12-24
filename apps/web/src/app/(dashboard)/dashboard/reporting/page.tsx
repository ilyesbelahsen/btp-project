import { ReportingPage } from "@/features/rapport/components/ReportingPage";
import {
  parseReportingFilters,
  type ReportingSearchParams,
} from "@/features/rapport/reporting-navigation";

interface PageProps {
  searchParams: Promise<ReportingSearchParams>;
}

export default async function Page({ searchParams }: PageProps) {
  const initialFilters = parseReportingFilters(await searchParams);
  return <ReportingPage initialFilters={initialFilters} />;
}