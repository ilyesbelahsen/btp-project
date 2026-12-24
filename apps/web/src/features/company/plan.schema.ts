import { z } from "zod";

export const CompanyPlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  isLegacy: z.boolean(),
  monthlyPriceCents: z.number().nullable(),
  limits: z.object({
    workers: z.number().nullable(),
    activeChantiers: z.number().nullable(),
    patrons: z.number().nullable(),
    comptables: z.number().nullable(),
    conducteurs: z.number().nullable(),
    monthlyAiAnalyses: z.number(),
  }),
  usage: z.object({
    workers: z.number(),
    activeChantiers: z.number(),
    patrons: z.number(),
    comptables: z.number(),
    conducteurs: z.number(),
    monthlyAiAnalyses: z.number(),
  }),
});

export type CompanyPlan = z.infer<typeof CompanyPlanSchema>;
export type PlanCapacityResource = "workers" | "activeChantiers";
