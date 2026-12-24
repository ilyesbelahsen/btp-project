import type { Metadata } from "next";
import { ActivateAccountPage } from "@/features/auth/components/ActivateAccountPage";

export const metadata: Metadata = {
  title: "Activer mon compte — BTP Manager",
  referrer: "no-referrer",
};

interface PageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { token } = await searchParams;
  const initialToken = (Array.isArray(token) ? token[0] : token)?.trim() ?? "";

  return <ActivateAccountPage token={initialToken} />;
}
