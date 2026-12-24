import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { SubscriptionPlanModule } from '../subscription-plan/subscription-plan.module';
import { PlatformAdminAuthController } from './platform-admin-auth.controller';
import { PlatformAdminAuthService } from './platform-admin-auth.service';
import { PlatformAdminGuard } from './guards/platform-admin.guard';
import { PlatformController } from './platform-controller';
import { PlatformInvitationEmailService } from './platform-invitation-email.service';
import { PlatformProvisioningService } from './platform-provisioning.service';

@Module({
  imports: [
    ConfigModule,
    JwtModule.register({}),
    SubscriptionPlanModule,
  ],
  controllers: [PlatformAdminAuthController, PlatformController],
  providers: [
    PlatformAdminAuthService,
    PlatformAdminGuard,
    PlatformInvitationEmailService,
    PlatformProvisioningService,
  ],
})
export class PlatformAdminModule {}
