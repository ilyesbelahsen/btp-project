import { FournisseurDetailPage } from "@/features/fournisseur/components/FournisseurDetailPage";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function FournisseurDetailRoute({ params }: PageProps) {
  const { id } = await params;
  return <FournisseurDetailPage id={id} />;
}
