import { Module } from '@nestjs/common';
import { FournisseurController } from './fournisseur.controller';
import { FournisseurDocumentStorage } from './fournisseur-document.storage';
import { FournisseurService } from './fournisseur.service';

@Module({
  controllers: [FournisseurController],
  providers: [FournisseurService, FournisseurDocumentStorage],
  exports: [FournisseurService],
})
export class FournisseurModule {}
