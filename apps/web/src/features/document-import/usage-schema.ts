import { z } from "zod";

export const DocumentAiUsageSchema = z.object({
  periodStart: z.string().datetime(),
  periodEnd: z.string().datetime(),
  monthlyLimit: z.number().int().positive(),
  usedAnalyses: z.number().int().nonnegative(),
  remainingAnalyses: z.number().int().nonnegative(),
  canAnalyze: z.boolean(),
});

export type DocumentAiUsage = z.infer<typeof DocumentAiUsageSchema>;
