import { Module } from '@nestjs/common';
import { NoteFraisController } from './note-frais.controller';
import { NoteFraisJustificatifStorage } from './note-frais-justificatif.storage';
import { NoteFraisService } from './note-frais.service';

@Module({
  controllers: [NoteFraisController],
  providers: [NoteFraisService, NoteFraisJustificatifStorage],
})
export class NoteFraisModule {}
