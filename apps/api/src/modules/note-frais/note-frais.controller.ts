import {
  BadRequestException,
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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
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
  @UseInterceptors(
    FileInterceptor('justificatif', {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        if (!allowedTypes.includes(file.mimetype)) {
          callback(
            new BadRequestException(
              'Le justificatif doit être un PDF, JPG ou PNG',
            ),
            false,
          );
          return;
        }
        callback(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        chantierId: { type: 'string', format: 'uuid' },
        categorie: {
          type: 'string',
          enum: ['TRANSPORT', 'REPAS', 'HEBERGEMENT', 'MATERIEL', 'AUTRE'],
        },
        montant: { type: 'number' },
        date: { type: 'string', format: 'date' },
        description: { type: 'string', maxLength: 500 },
        justificatif: { type: 'string', format: 'binary' },
      },
      required: [
        'chantierId',
        'categorie',
        'montant',
        'date',
        'description',
        'justificatif',
      ],
    },
  })
  @ApiOperation({
    summary: 'Déclare une note de frais avec facture ou reçu justificatif',
  })
  create(
    @CurrentUser() user: { id: string; companyId: string; role: string },
    @Body() dto: CreateNoteFraisDto,
    @UploadedFile() justificatif: Express.Multer.File | undefined,
  ) {
    if (!justificatif) {
      throw new BadRequestException(
        'Une facture ou un reçu justificatif est requis',
      );
    }
    return this.noteFraisService.create(
      user.companyId,
      user.id,
      user.role,
      dto,
      justificatif,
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
    return this.noteFraisService.controler(id, user.companyId, user.id, dto);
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
