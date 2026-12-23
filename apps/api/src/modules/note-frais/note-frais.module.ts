import { Module } from '@nestjs/common';
import { NoteFraisController } from './note-frais.controller';
import { NoteFraisService } from './note-frais.service';

@Module({
  controllers: [NoteFraisController],
  providers: [NoteFraisService],
})
export class NoteFraisModule {}
