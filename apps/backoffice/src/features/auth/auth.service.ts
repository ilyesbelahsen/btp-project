import { apiRequest } from '../../services/api';
import {
  PlatformAdminSessionSchema,
  type PlatformAdmin,
} from './types';

export const authService = {
  async login(email: string, password: string): Promise<PlatformAdmin> {
    const result = await apiRequest('/platform-admin-auth/login', {
      method: 'POST',
      body: { email, password },
    });
    return PlatformAdminSessionSchema.parse(result).admin;
  },

  async currentAdmin(): Promise<PlatformAdmin> {
    const result = await apiRequest('/platform-admin-auth/me');
    return PlatformAdminSessionSchema.parse(result).admin;
  },

  async logout(): Promise<void> {
    await apiRequest('/platform-admin-auth/logout', { method: 'POST' });
  },
};
