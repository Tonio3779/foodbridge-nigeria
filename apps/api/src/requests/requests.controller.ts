import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { RequestStatus } from '@prisma/client';
import { RequestsService } from './requests.service';
import { AuthUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../common/auth';
class CreateRequestDto { @IsUUID() donationId: string; @IsUUID() ngoOrganizationId: string; @IsNumber() @Min(0.01) requestedQuantity: number; @IsOptional() @IsString() message?: string; }
class DecisionDto { @IsEnum(RequestStatus) status: RequestStatus; @IsOptional() @IsString() decisionNote?: string; }
@Controller('donation-requests') @UseGuards(JwtAuthGuard)
export class RequestsController {
  constructor(private service: RequestsService) {}
  @Post() @UseGuards(RolesGuard) @Roles('NGO') create(@CurrentUser() u: AuthUser, @Body() dto: CreateRequestDto) { return this.service.create(u.sub, u.role as any, dto); }
  @Get('mine') mine(@CurrentUser() u: AuthUser) { return this.service.mine(u.sub, u.role as any); }
  @Patch(':id/decision') decide(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: DecisionDto) { return this.service.decide(u.sub, u.role as any, id, dto.status, dto.decisionNote); }
}
