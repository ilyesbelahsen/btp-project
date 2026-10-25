import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { FacturationController } from './facturation.controller';
import { FacturationService } from './facturation.service';

@Module({
  imports: [PrismaModule],
  controllers: [FacturationController],
  providers: [FacturationService],
})
export class FacturationModule {}
