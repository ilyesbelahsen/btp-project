import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateFournisseurDto } from './dto/create-fournisseur.dto';
import { FournisseurTypeQueryDto } from './dto/fournisseur-type-query.dto';
import { FournisseurService } from './fournisseur.service';

@ApiTags('fournisseurs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('fournisseurs')
export class FournisseurController {
  constructor(private readonly fournisseurService: FournisseurService) {}

  @Get()
  @Roles('ADMIN', 'PATRON', 'COMPTABLE', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Liste les fournisseurs de l entreprise par type' })
  findByType(
    @CurrentUser() user: { companyId: string },
    @Query() query: FournisseurTypeQueryDto,
  ) {
    return this.fournisseurService.findByType(user.companyId, query.type);
  }

  @Get(':id')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE')
  @ApiOperation({ summary: 'Consulte un fournisseur de l entreprise' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { companyId: string },
  ) {
    return this.fournisseurService.findOne(id, user.companyId);
  }

  @Post()
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Ajoute un fournisseur à l entreprise' })
  create(
    @CurrentUser() user: { companyId: string },
    @Body() dto: CreateFournisseurDto,
  ) {
    return this.fournisseurService.create(user.companyId, dto);
  }
}
