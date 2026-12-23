import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export type PlatformAdminIdentity = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
};

export const CurrentPlatformAdmin = createParamDecorator(
  (_data: unknown, context: ExecutionContext): PlatformAdminIdentity => {
    const request = context
      .switchToHttp()
      .getRequest<{ platformAdmin: PlatformAdminIdentity }>();
    return request.platformAdmin;
  },
);
