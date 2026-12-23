import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { isAllowedBackofficeOrigin } from '../../common/backoffice-origin';
import { AcceptInvitationDto } from './dto/create-company-provisioning.dto';
import { PlatformAdminLoginDto } from './dto/platform-admin-login.dto';
import {
  CurrentPlatformAdmin,
  type PlatformAdminIdentity,
} from './decorators/current-platform-admin.decorator';
import { PlatformAdminGuard } from './guards/platform-admin.guard';
import { PlatformAdminAuthService } from './platform-admin-auth.service';

@ApiTags('platform-admin-auth')
@Controller('platform-admin-auth')
export class PlatformAdminAuthController {
  constructor(private readonly authService: PlatformAdminAuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ouvre une session du personnel BTP Manager' })
  async login(
    @Body() dto: PlatformAdminLoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.assertBackofficeRequest(request);
    const session = await this.authService.login(dto);
    response.cookie('btp_platform_admin_token', session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 60 * 1000,
      path: '/api',
    });
    return { admin: session.admin };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.assertBackofficeRequest(request);
    response.clearCookie('btp_platform_admin_token', {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api',
    });
  }

  @Get('me')
  @UseGuards(PlatformAdminGuard)
  @ApiOperation({ summary: 'Vérifie la session du personnel connecté' })
  me(@CurrentPlatformAdmin() admin: PlatformAdminIdentity) {
    return { admin };
  }

  @Post('accept-invitation')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Active un compte à partir de son invitation' })
  acceptInvitation(@Body() dto: AcceptInvitationDto) {
    return this.authService.acceptInvitation(dto.token, dto.password);
  }

  private assertBackofficeRequest(request: Request): void {
    if (request.headers['x-btp-backoffice'] !== '1') {
      throw new ForbiddenException('Requête back-office invalide');
    }

    const origin = request.headers.origin;
    if (!isAllowedBackofficeOrigin(origin)) {
      throw new ForbiddenException('Origine back-office non autorisée');
    }
  }
}
