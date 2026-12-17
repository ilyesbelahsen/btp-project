import {
  Body,
  BadRequestException,
  Controller,
  Get,
  Param,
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
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateFournisseurDto } from './dto/create-fournisseur.dto';
import { FournisseurDocumentDto } from './dto/fournisseur-document.dto';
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
  findOne(@Param('id') id: string, @CurrentUser() user: { companyId: string }) {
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
        type: { type: 'string', enum: ['URSSAF', 'ASSURANCE_CIVILE'] },
        file: { type: 'string', format: 'binary' },
      },
      required: ['type', 'file'],
    },
  })
  @ApiOperation({ summary: 'Ajoute un justificatif à un sous-traitant' })
  addDocument(
    @Param('id') id: string,
    @CurrentUser() user: { companyId: string },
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
    );
  }
}
