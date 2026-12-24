import { Module } from '@nestjs/common';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { SubscriptionPlanModule } from '../subscription-plan/subscription-plan.module';

@Module({
  imports: [SubscriptionPlanModule],
  controllers: [CompanyController],
  providers: [CompanyService],
})
export class CompanyModule {}
