import { Body, Controller, Get, Param, Post, Query, Patch, UseGuards } from '@nestjs/common';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { DonationCategory } from '@prisma/client';
import { DonationsService } from './donations.service';
import { AuthUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../common/auth';
class CreateDonationDto { @IsUUID() donorOrganizationId: string; @IsString() title: string; @IsString() description: string; @IsEnum(DonationCategory) category: DonationCategory; @IsNumber() @Min(0.01) quantity: number; @IsString() unit: string; @IsOptional() @IsString() storageRequirements?: string; @IsOptional() @IsString() packagingDetails?: string; @IsOptional() @IsDateString() preparedAt?: string; @IsOptional() @IsDateString() expiryDate?: string; @IsDateString() collectionDeadline: string; @IsString() pickupAddress: string; @IsString() city: string; @IsOptional() @IsString() state?: string; }
@Controller('donations') @UseGuards(JwtAuthGuard)
export class DonationsController {
  constructor(private service: DonationsService) {}
  @Post() @UseGuards(RolesGuard) @Roles('DONOR','ADMIN') create(@CurrentUser() u: AuthUser, @Body() dto: CreateDonationDto) { return this.service.create(u.sub, u.role as any, dto); }
  @Get() @UseGuards(RolesGuard) @Roles('NGO','ADMIN','DONOR') list(@Query() q: any) { return this.service.list(q); }
  @Get('mine') @UseGuards(RolesGuard) @Roles('DONOR','ADMIN') mine(@CurrentUser() u: AuthUser) { return this.service.mine(u.sub); }
  @Patch(':id/withdraw') withdraw(@CurrentUser() u: AuthUser, @Param('id') id: string) { return this.service.withdraw(u.sub, u.role as any, id); }
}
