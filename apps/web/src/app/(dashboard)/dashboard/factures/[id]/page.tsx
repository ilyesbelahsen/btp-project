import { FactureDetailPage } from "@/features/facturation/components/FactureDetailPage";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ periode?: string | string[] }>;
}

export default async function FactureDetailRoute({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, { periode }] = await Promise.all([params, searchParams]);
  const returnPeriod = Array.isArray(periode) ? periode[0] : periode;
  return <FactureDetailPage factureId={id} returnPeriod={returnPeriod} />;
}
