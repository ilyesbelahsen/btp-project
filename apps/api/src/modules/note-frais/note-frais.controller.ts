import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ControleNoteFraisDto } from './dto/controle-note-frais.dto';
import { CreateNoteFraisDto } from './dto/create-note-frais.dto';
import { FindNotesFraisQueryDto } from './dto/find-notes-frais-query.dto';
import { RembourserNoteFraisDto } from './dto/rembourser-note-frais.dto';
import { NoteFraisService } from './note-frais.service';

@ApiTags('notes-de-frais')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notes-de-frais')
export class NoteFraisController {
  constructor(private readonly noteFraisService: NoteFraisService) {}

  @Post()
  @Roles('PATRON', 'COMPTABLE', 'CONDUCTEUR', 'OUVRIER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Déclare une note de frais sur un chantier' })
  create(
    @CurrentUser() user: { id: string; companyId: string; role: string },
    @Body() dto: CreateNoteFraisDto,
  ) {
    return this.noteFraisService.create(
      user.companyId,
      user.id,
      user.role,
      dto,
    );
  }

  @Get()
  @Roles('PATRON', 'COMPTABLE', 'CONDUCTEUR', 'OUVRIER')
  @ApiOperation({ summary: 'Liste les notes de frais accessibles' })
  findAll(
    @CurrentUser() user: { id: string; companyId: string; role: string },
    @Query() query: FindNotesFraisQueryDto,
  ) {
    return this.noteFraisService.findAll(
      user.companyId,
      user.id,
      user.role,
      query.chantierId,
    );
  }

  @Patch(':id/controle')
  @Roles('PATRON', 'COMPTABLE')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Accepte ou rejette une note de frais' })
  controler(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string },
    @Body() dto: ControleNoteFraisDto,
  ) {
    return this.noteFraisService.controler(
      id,
      user.companyId,
      user.id,
      dto,
    );
  }

  @Patch(':id/remboursement')
  @Roles('PATRON', 'COMPTABLE')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enregistre le remboursement d une note acceptée' })
  rembourser(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string },
    @Body() dto: RembourserNoteFraisDto,
  ) {
    return this.noteFraisService.rembourser(
      id,
      user.companyId,
      user.id,
      dto.dateRemboursement,
    );
  }
}
