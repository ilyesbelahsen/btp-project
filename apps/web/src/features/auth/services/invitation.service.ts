import { api } from "@/services/api";
import { z } from "zod";

const InvitationAcceptanceSchema = z.object({
  accepted: z.literal(true),
});

export const invitationService = {
  async accept(token: string, password: string): Promise<void> {
    const { data } = await api.post<unknown>(
      "/platform-admin-auth/accept-invitation",
      { token, password },
    );
    InvitationAcceptanceSchema.parse(data);
  },
};
