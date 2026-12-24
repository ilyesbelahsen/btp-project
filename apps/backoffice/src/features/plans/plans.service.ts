import { apiRequest } from '../../services/api';
import {
  PlanSchema,
  UpdatePlanSchema,
  type SubscriptionPlan,
  type UpdatePlanInput,
} from './types';

export const plansService = {
  async listCatalog(): Promise<SubscriptionPlan[]> {
    return PlanSchema.array().parse(
      await apiRequest('/platform/plans/catalog'),
    );
  },

  async update(planId: string, input: UpdatePlanInput): Promise<SubscriptionPlan> {
    return PlanSchema.parse(
      await apiRequest(`/platform/plans/${encodeURIComponent(planId)}`, {
        method: 'PATCH',
        body: UpdatePlanSchema.parse(input),
      }),
    );
  },
};
