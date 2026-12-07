
import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';

import { Role } from '@prisma/client';

import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../common/auth';

import { SmartRescueService } from './smart-rescue.service';

@Controller('smart-rescue')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SmartRescueController {
  constructor(
    private readonly smartRescueService: SmartRescueService,
  ) {}

  @Get('donations/:id/recommendations')
  @Roles('DONOR', 'ADMIN')
  getRecommendations(
    @Param('id') donationId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.smartRescueService.getRecommendations(
      donationId,
      user.sub,
      user.role as Role,
    );
  }
}
