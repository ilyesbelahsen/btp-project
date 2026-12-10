import { FactureDetailPage } from "@/features/facturation/components/FactureDetailPage";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function FactureDetailRoute({ params }: PageProps) {
  const { id } = await params;
  return <FactureDetailPage factureId={id} />;
}
