import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  UseGuards,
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
import type { CurrentUserPayload } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateFournisseurDto } from './dto/create-fournisseur.dto';
import { FournisseurDocumentDto } from './dto/fournisseur-document.dto';
import { FournisseurTypeQueryDto } from './dto/fournisseur-type-query.dto';
import { UpdateFournisseurDto } from './dto/update-fournisseur.dto';
import { UpdateFournisseurDocumentDto } from './dto/update-fournisseur-document.dto';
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
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: FournisseurTypeQueryDto,
  ) {
    return this.fournisseurService.findByType(user.companyId, query.type);
  }

  @Get(':id')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE')
  @ApiOperation({ summary: 'Consulte un fournisseur de l entreprise' })
  findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.fournisseurService.findOne(id, user.companyId);
  }

  @Post()
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Ajoute un fournisseur à l entreprise' })
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateFournisseurDto,
  ) {
    return this.fournisseurService.create(user.companyId, dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Modifie les coordonnées d un fournisseur' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateFournisseurDto,
  ) {
    return this.fournisseurService.update(id, user.companyId, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Supprime un fournisseur sans dépense associée' })
  delete(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.fournisseurService.delete(id, user.companyId);
  }

  @Post(':id/documents')
  @Roles('ADMIN', 'PATRON')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        if (!allowedTypes.includes(file.mimetype)) {
          callback(
            new BadRequestException(
              'Seuls les documents PDF, JPG et PNG sont acceptés',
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
        type: {
          type: 'string',
          enum: ['URSSAF', 'ASSURANCE_CIVILE', 'AUTRE'],
        },
        customType: { type: 'string', maxLength: 100 },
        file: { type: 'string', format: 'binary' },
      },
      required: ['type', 'file'],
    },
  })
  @ApiOperation({ summary: 'Ajoute un justificatif à un sous-traitant' })
  addDocument(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: FournisseurDocumentDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Le fichier du justificatif est requis');
    }
    return this.fournisseurService.addDocument(
      id,
      user.companyId,
      dto.type,
      file,
      dto.customType,
    );
  }

  @Patch(':id/documents/:documentId')
  @Roles('ADMIN', 'PATRON')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        if (!allowedTypes.includes(file.mimetype)) {
          callback(
            new BadRequestException(
              'Seuls les documents PDF, JPG et PNG sont acceptés',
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
        type: {
          type: 'string',
          enum: ['URSSAF', 'ASSURANCE_CIVILE', 'AUTRE'],
        },
        customType: { type: 'string', maxLength: 100 },
        file: { type: 'string', format: 'binary' },
      },
      required: ['type'],
    },
  })
  @ApiOperation({ summary: 'Modifie un justificatif de sous-traitant' })
  updateDocument(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateFournisseurDocumentDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.fournisseurService.updateDocument(
      id,
      documentId,
      user.companyId,
      dto.type,
      dto.customType,
      file,
    );
  }

  @Delete(':id/documents/:documentId')
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Supprime un justificatif de sous-traitant' })
  deleteDocument(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.fournisseurService.deleteDocument(
      id,
      documentId,
      user.companyId,
    );
  }
}
