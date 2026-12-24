import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from './roles.decorator';

export interface CurrentUserPayload {
  id: string;
  email: string;
  role: UserRole;
  companyId: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserPayload => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ user: CurrentUserPayload }>();
    return request.user;
  },
);
