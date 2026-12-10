import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateEncaissementDto } from './dto/create-encaissement.dto';
import { CreateFactureDto } from './dto/create-facture.dto';
import { CreateFactureRetourGarantieDto } from './dto/create-facture-retour-garantie.dto';
import { CreateSituationDto } from './dto/create-situation.dto';
import { UpdateFactureStatutDto } from './dto/update-facture-statut.dto';
import { UpdateSituationDto } from './dto/update-situation.dto';
import { FacturationService } from './facturation.service';

@ApiTags('facturation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('facturation')
export class FacturationController {
  constructor(private readonly facturationService: FacturationService) {}

  @Get('chantiers/:chantierId/situations')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Liste les situations d un chantier' })
  findByChantier(
    @Param('chantierId') chantierId: string,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.facturationService.findByChantier(
      chantierId,
      user.companyId,
      user.id,
      user.role,
    );
  }

  @Get('chantiers/:chantierId/retour-garantie')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Consulte la retenue de garantie d un chantier' })
  getRetourGarantie(
    @Param('chantierId') chantierId: string,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.facturationService.getRetourGarantie(
      chantierId,
      user.companyId,
      user.id,
      user.role,
    );
  }

  @Post('chantiers/:chantierId/retour-garantie')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE')
  @ApiOperation({
    summary: 'Crée et marque envoyée la facture de retour de garantie',
  })
  createFactureRetourGarantie(
    @Param('chantierId') chantierId: string,
    @Body() dto: CreateFactureRetourGarantieDto,
    @CurrentUser() user: { id: string; companyId: string },
  ) {
    return this.facturationService.createFactureRetourGarantie(
      chantierId,
      user.companyId,
      user.id,
      dto,
    );
  }

  @Get('situations/:id')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Détail d une situation' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.facturationService.findOne(
      id,
      user.companyId,
      user.id,
      user.role,
    );
  }

  @Post('chantiers/:chantierId/situations')
  @Roles('ADMIN', 'PATRON', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Crée une situation mensuelle' })
  create(
    @Param('chantierId') chantierId: string,
    @Body() dto: CreateSituationDto,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.facturationService.create(
      chantierId,
      user.companyId,
      user.id,
      user.role,
      dto,
    );
  }

  @Patch('situations/:id')
  @Roles('ADMIN', 'PATRON', 'CONDUCTEUR')
  @ApiOperation({
    summary:
      'Modifie une situation non validée ou rouvre une situation en attente d encaissement',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSituationDto,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.facturationService.update(
      id,
      user.companyId,
      user.id,
      user.role,
      dto,
    );
  }

  @Post('situations/:id/soumettre')
  @Roles('ADMIN', 'PATRON', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Soumet une situation au contrôle' })
  submit(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.facturationService.submit(
      id,
      user.companyId,
      user.id,
      user.role,
    );
  }

  @Post('situations/:id/valider')
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Valide une situation' })
  validate(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string },
  ) {
    return this.facturationService.validate(id, user.companyId, user.id);
  }

  @Post('situations/:id/corriger')
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Renvoye une situation en correction' })
  requestCorrection(
    @Param('id') id: string,
    @Body('motif') motif: string,
    @CurrentUser() user: { companyId: string },
  ) {
    return this.facturationService.requestCorrection(id, user.companyId, motif);
  }

  @Post('situations/:id/facture')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE')
  @ApiOperation({ summary: 'Associe une facture à une situation validée' })
  createFacture(
    @Param('id') id: string,
    @Body() dto: CreateFactureDto,
    @CurrentUser() user: { companyId: string },
  ) {
    return this.facturationService.createFacture(id, user.companyId, dto);
  }

  @Patch('factures/:id/statut')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE')
  @ApiOperation({ summary: 'Fait évoluer le statut d une facture' })
  updateFactureStatus(
    @Param('id') id: string,
    @Body() dto: UpdateFactureStatutDto,
    @CurrentUser() user: { companyId: string },
  ) {
    return this.facturationService.updateFactureStatus(id, user.companyId, dto);
  }

  @Get('factures/:id')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE')
  @ApiOperation({ summary: 'Consulte le détail d une facture' })
  findOneFacture(
    @Param('id') id: string,
    @CurrentUser() user: { companyId: string },
  ) {
    return this.facturationService.findOneFacture(id, user.companyId);
  }

  @Post('factures/:id/encaissements')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE')
  @ApiOperation({ summary: 'Enregistre un encaissement' })
  addEncaissement(
    @Param('id') id: string,
    @Body() dto: CreateEncaissementDto,
    @CurrentUser() user: { companyId: string },
  ) {
    return this.facturationService.addEncaissement(id, user.companyId, dto);
  }
}
