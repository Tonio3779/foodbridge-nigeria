import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { OrganizationType, VerificationStatus } from '@prisma/client';
import { OrganizationsService } from './organizations.service';
import { AuthUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../common/auth';
class CreateOrganizationDto { @IsString() name: string; @IsEnum(OrganizationType) type: OrganizationType; @IsOptional() @IsString() email?: string; @IsOptional() @IsString() phone?: string; @IsString() address: string; @IsString() city: string; @IsOptional() @IsString() state?: string; @IsOptional() @IsString() registrationNumber?: string; @IsOptional() @IsString() documentUrl?: string; }
class VerifyDto { @IsEnum(VerificationStatus) status: VerificationStatus; @IsOptional() @IsString() notes?: string; }
@Controller('organizations') @UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private service: OrganizationsService) {}
  @Post() create(@CurrentUser() u: AuthUser, @Body() dto: CreateOrganizationDto) { return this.service.create(u.sub, u.role as any, dto); }
  @Get('mine') mine(@CurrentUser() u: AuthUser) { return this.service.mine(u.sub); }
  @Get() @UseGuards(RolesGuard) @Roles('ADMIN') list() { return this.service.list(); }
  @Patch(':id/verify') @UseGuards(RolesGuard) @Roles('ADMIN') verify(@Param('id') id: string, @Body() dto: VerifyDto) { return this.service.verify(id, dto.status, dto.notes); }
}
