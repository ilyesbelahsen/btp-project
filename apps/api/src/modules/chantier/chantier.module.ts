import { Module } from '@nestjs/common';
import { ChantierController } from './chantier.controller';
import { ChantierService } from './chantier.service';
import { PrismaModule } from '../prisma/prisma.module';
import { SubscriptionPlanModule } from '../subscription-plan/subscription-plan.module';

@Module({
  imports: [PrismaModule, SubscriptionPlanModule],
  controllers: [ChantierController],
  providers: [ChantierService],
  exports: [ChantierService],
})
export class ChantierModule {}
