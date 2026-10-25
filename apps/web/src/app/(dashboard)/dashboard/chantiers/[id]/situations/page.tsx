import { SituationsPage } from "@/features/facturation/components/SituationsPage";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ChantierSituationsPage({ params }: PageProps) {
  const { id } = await params;
  return <SituationsPage chantierId={id} />;
}
