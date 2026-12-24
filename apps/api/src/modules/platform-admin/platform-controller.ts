import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentPlatformAdmin,
  type PlatformAdminIdentity,
} from './decorators/current-platform-admin.decorator';
import {
  CreateCompanyInvitationsDto,
  CreateCompanyProvisioningDto,
  SetCompanyUserStatusDto,
  UpdateCompanyPlanDto,
} from './dto/create-company-provisioning.dto';
import { UpdateSubscriptionPlanDto } from './dto/update-subscription-plan.dto';
import { PlatformAdminGuard } from './guards/platform-admin.guard';
import { PlatformProvisioningService } from './platform-provisioning.service';

@ApiTags('platform')
@UseGuards(PlatformAdminGuard)
@Controller('platform')
export class PlatformController {
  constructor(
    private readonly provisioningService: PlatformProvisioningService,
  ) {}

  @Get('overview')
  @ApiOperation({ summary: 'Consulte les indicateurs du back-office' })
  getOverview() {
    return this.provisioningService.getOverview();
  }

  @Get('plans')
  @ApiOperation({ summary: 'Liste les forfaits proposés aux entreprises' })
  listPlans() {
    return this.provisioningService.listPlans();
  }

  @Get('plans/catalog')
  @ApiOperation({ summary: 'Consulte le catalogue complet des forfaits' })
  listPlanCatalog() {
    return this.provisioningService.listPlanCatalog();
  }

  @Patch('plans/:planId')
  @ApiOperation({ summary: 'Modifie la configuration d’un forfait' })
  updatePlan(
    @Param('planId') planId: string,
    @Body() dto: UpdateSubscriptionPlanDto,
    @CurrentPlatformAdmin() actor: PlatformAdminIdentity,
  ) {
    return this.provisioningService.updatePlan(planId, dto, actor);
  }

  @Get('companies')
  @ApiOperation({ summary: 'Recherche les entreprises clientes' })
  findCompanies(@Query('search') search?: string) {
    return this.provisioningService.findCompanies(search);
  }

  @Get('companies/:companyId')
  @ApiOperation({ summary: 'Consulte une entreprise et ses comptes' })
  findCompany(@Param('companyId') companyId: string) {
    return this.provisioningService.findCompany(companyId);
  }

  @Post('companies')
  @ApiOperation({ summary: 'Provisionne une entreprise et son équipe initiale' })
  createCompany(
    @Body() dto: CreateCompanyProvisioningDto,
    @CurrentPlatformAdmin() actor: PlatformAdminIdentity,
  ) {
    return this.provisioningService.createCompany(dto, actor);
  }

  @Patch('companies/:companyId/plan')
  @ApiOperation({ summary: 'Attribue un forfait à une entreprise existante' })
  setCompanyPlan(
    @Param('companyId') companyId: string,
    @Body() dto: UpdateCompanyPlanDto,
    @CurrentPlatformAdmin() actor: PlatformAdminIdentity,
  ) {
    return this.provisioningService.setCompanyPlan(
      companyId,
      dto.planId,
      actor,
    );
  }

  @Post('companies/:companyId/invitations')
  @ApiOperation({ summary: 'Invite des membres dans une entreprise existante' })
  inviteMembers(
    @Param('companyId') companyId: string,
    @Body() dto: CreateCompanyInvitationsDto,
    @CurrentPlatformAdmin() actor: PlatformAdminIdentity,
  ) {
    return this.provisioningService.inviteMembers(companyId, dto, actor);
  }

  @Post('invitations/:invitationId/resend')
  @ApiOperation({ summary: 'Renvoie un lien d’activation à usage unique' })
  resendInvitation(
    @Param('invitationId') invitationId: string,
    @CurrentPlatformAdmin() actor: PlatformAdminIdentity,
  ) {
    return this.provisioningService.resendInvitation(invitationId, actor);
  }

  @Patch('users/:userId/status')
  @ApiOperation({ summary: 'Active ou suspend un compte client' })
  setUserStatus(
    @Param('userId') userId: string,
    @Body() dto: SetCompanyUserStatusDto,
    @CurrentPlatformAdmin() actor: PlatformAdminIdentity,
  ) {
    return this.provisioningService.setUserStatus(
      userId,
      dto.isActive,
      actor,
    );
  }
}
