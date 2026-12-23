import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma/prisma.module';
import { RedisModule } from './modules/redis/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { CompanyModule } from './modules/company/company.module';
import { UsersModule } from './modules/users/users.module';
import { ChantierModule } from './modules/chantier/chantier.module';
import { PointageModule } from './modules/pointage/pointage.module';
import { DepenseModule } from './modules/depense/depense.module';
import { SeedModule } from './modules/seed/seed.module';
import { RapportModule } from './modules/rapport/rapport.module';
import { TacheChantierModule } from './modules/tache-chantier/tache-chantier.module';
import { PaieModule } from './modules/paie/paie.module';
import { ZoneModule } from './modules/zone/zone.module';
import { FacturationModule } from './modules/facturation/facturation.module';
import { FournisseurModule } from './modules/fournisseur/fournisseur.module';
import { DocumentImportModule } from './modules/document-import/document-import.module';
import { NoteFraisModule } from './modules/note-frais/note-frais.module';
import { PlatformAdminModule } from './modules/platform-admin/platform-admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    AuthModule,
    CompanyModule,
    UsersModule,
    ChantierModule,
    PointageModule,
    DepenseModule,
    SeedModule,
    RapportModule,
    TacheChantierModule,
    PaieModule,
    ZoneModule,
    FacturationModule,
    FournisseurModule,
    DocumentImportModule,
    NoteFraisModule,
    PlatformAdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
