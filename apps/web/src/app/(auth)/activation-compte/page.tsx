import type { Metadata } from "next";
import { ActivateAccountPage } from "@/features/auth/components/ActivateAccountPage";

export const metadata: Metadata = {
  title: "Activer mon compte — BTP Manager",
  referrer: "no-referrer",
};

export default function Page() {
  return <ActivateAccountPage />;
}
