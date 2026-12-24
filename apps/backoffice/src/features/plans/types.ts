import { z } from 'zod';

export const PlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  monthlyPriceCents: z.number().nullable(),
  maxWorkers: z.number().nullable(),
  maxActiveChantiers: z.number().nullable(),
  maxPatrons: z.number().nullable(),
  maxComptables: z.number().nullable(),
  maxConducteurs: z.number().nullable(),
  monthlyAiAnalysisLimit: z.number().nullable(),
  isSellable: z.boolean(),
});

export type SubscriptionPlan = z.infer<typeof PlanSchema>;

export const UpdatePlanSchema = z.object({
  name: z.string().trim().min(2, 'Le nom doit comporter au moins 2 caractères.').max(80),
  monthlyPriceCents: z.number().int().min(0, 'Le prix ne peut pas être négatif.'),
  maxWorkers: z.number().int().min(1, 'Le plafond doit être supérieur à zéro.'),
  maxActiveChantiers: z.number().int().min(1, 'Le plafond doit être supérieur à zéro.'),
  maxPatrons: z.number().int().min(1, 'Le plafond doit être supérieur à zéro.'),
  maxComptables: z.number().int().min(1, 'Le plafond doit être supérieur à zéro.'),
  maxConducteurs: z.number().int().min(1, 'Le plafond doit être supérieur à zéro.'),
  monthlyAiAnalysisLimit: z.number().int().min(0, 'Le quota IA ne peut pas être négatif.'),
  isSellable: z.boolean(),
});

export type UpdatePlanInput = z.infer<typeof UpdatePlanSchema>;
