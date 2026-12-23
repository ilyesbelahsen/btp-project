import { z } from 'zod';

export const PlatformAdminSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
});

export const PlatformAdminSessionSchema = z.object({
  admin: PlatformAdminSchema,
});

export type PlatformAdmin = z.infer<typeof PlatformAdminSchema>;
