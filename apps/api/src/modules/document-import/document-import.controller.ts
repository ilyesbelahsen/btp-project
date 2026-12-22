import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ConfirmDocumentImportDto } from './dto/confirm-document-import.dto';
import { CreateDocumentImportDto } from './dto/create-document-import.dto';
import { DocumentImportService } from './document-import.service';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_BATCH_FILES = 5;
const ALLOWED_CONTENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

@ApiTags('document-imports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('document-imports')
export class DocumentImportController {
  constructor(private readonly service: DocumentImportService) {}

  @Post('batch')
  @Roles('ADMIN', 'PATRON')
  @UseInterceptors(
    FilesInterceptor('files', MAX_BATCH_FILES, {
      limits: { fileSize: MAX_FILE_SIZE, files: MAX_BATCH_FILES },
      fileFilter: (_request, file, callback) => {
        if (!ALLOWED_CONTENT_TYPES.includes(file.mimetype)) {
          callback(
            new BadRequestException(
              'Seuls les fichiers PDF et Excel .xlsx sont acceptés',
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
        files: {
          type: 'array',
          minItems: 2,
          maxItems: MAX_BATCH_FILES,
          items: { type: 'string', format: 'binary' },
        },
      },
      required: ['files'],
    },
  })
  @ApiOperation({
    summary: 'Analyse et synchronise plusieurs documents pour un chantier',
  })
  createBatch(
    @CurrentUser() user: { id: string; companyId: string; role: string },
    @UploadedFiles() files: Express.Multer.File[] | undefined,
  ) {
    return this.service.createBatch(user, files);
  }

  @Post()
  @Roles('ADMIN', 'PATRON', 'CONDUCTEUR')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (_request, file, callback) => {
        if (!ALLOWED_CONTENT_TYPES.includes(file.mimetype)) {
          callback(
            new BadRequestException(
              'Seuls les fichiers PDF et Excel .xlsx sont acceptés',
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
        context: {
          type: 'string',
          enum: ['CREATION_CHANTIER', 'TACHES', 'DEPENSE'],
        },
        chantierId: { type: 'string', format: 'uuid' },
        file: { type: 'string', format: 'binary' },
      },
      required: ['context', 'file'],
    },
  })
  @ApiOperation({ summary: 'Analyse un document métier sans créer de données' })
  create(
    @CurrentUser() user: { id: string; companyId: string; role: string },
    @Body() dto: CreateDocumentImportDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Le document à analyser est requis');
    }
    return this.service.create(user, dto, file);
  }

  @Get('usage')
  @Roles('PATRON')
  @ApiOperation({
    summary: 'Consulte le quota mensuel d’analyses documentaires',
  })
  getUsage(
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.service.getUsage(user);
  }

  @Get(':id')
  @Roles('ADMIN', 'PATRON', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Consulte un brouillon d’import' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.service.findOne(id, user);
  }

  @Post(':id/confirm')
  @Roles('ADMIN', 'PATRON', 'CONDUCTEUR')
  @ApiOperation({
    summary: 'Confirme les valeurs revues et enregistre les données métier',
  })
  confirm(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string; role: string },
    @Body() dto: ConfirmDocumentImportDto,
  ) {
    return this.service.confirm(id, user, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'PATRON', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Abandonne un import et supprime son fichier' })
  abandon(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; companyId: string; role: string },
  ) {
    return this.service.abandon(id, user);
  }
}
