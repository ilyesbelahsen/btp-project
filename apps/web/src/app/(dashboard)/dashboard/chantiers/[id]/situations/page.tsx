import { SituationsPage } from "@/features/facturation/components/SituationsPage";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ periode?: string | string[] }>;
}

export default async function ChantierSituationsPage({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, { periode }] = await Promise.all([params, searchParams]);
  const initialPeriod = Array.isArray(periode) ? periode[0] : periode;
  return <SituationsPage chantierId={id} initialPeriod={initialPeriod} />;
}
