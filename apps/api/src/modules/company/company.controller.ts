import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UpdateCompanyProfileDto } from './dto/update-company-profile.dto';
import { CompanyService } from './company.service';
import { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';

@ApiTags('company')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('company')
export class CompanyController {
  constructor(
    private readonly companyService: CompanyService,
    private readonly planService: SubscriptionPlanService,
  ) {}

  @Get('plan')
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Consulte le forfait et ses consommations' })
  getPlan(@CurrentUser() user: CurrentUserPayload) {
    return this.planService.getCompanyOverview(user.companyId);
  }

  @Get('me')
  @Roles('ADMIN', 'PATRON', 'COMPTABLE', 'CONDUCTEUR')
  @ApiOperation({ summary: 'Consulte le profil de son entreprise' })
  findProfile(@CurrentUser() user: CurrentUserPayload) {
    return this.companyService.findProfile(user.companyId);
  }

  @Patch('me')
  @Roles('ADMIN', 'PATRON')
  @ApiOperation({ summary: 'Modifie le profil de son entreprise' })
  updateProfile(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateCompanyProfileDto,
  ) {
    return this.companyService.updateProfile(user.companyId, dto);
  }
}
