import { Module } from '@nestjs/common';
import { ChantierModule } from '../chantier/chantier.module';
import { DepenseModule } from '../depense/depense.module';
import { TacheChantierModule } from '../tache-chantier/tache-chantier.module';
import { PrismaModule } from '../prisma/prisma.module';
import { DocumentImportController } from './document-import.controller';
import { DocumentImportService } from './document-import.service';
import { DocumentImportStorage } from './document-import.storage';
import { OpenAiDocumentAnalyzer } from './openai-document-analyzer.service';
import { DocumentAiUsageService } from './document-ai-usage.service';

@Module({
  imports: [
    PrismaModule,
    ChantierModule,
    TacheChantierModule,
    DepenseModule,
  ],
  controllers: [DocumentImportController],
  providers: [
    DocumentImportService,
    DocumentImportStorage,
    OpenAiDocumentAnalyzer,
    DocumentAiUsageService,
  ],
})
export class DocumentImportModule {}
