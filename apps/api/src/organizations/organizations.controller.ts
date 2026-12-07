import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import {
  DonationCategory,
  OrganizationType,
  VerificationStatus,
} from '@prisma/client';

import { OrganizationsService } from './organizations.service';

import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../common/auth';

class CreateOrganizationDto {
  @IsString()
  name: string;

  @IsEnum(OrganizationType)
  type: OrganizationType;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  address: string;

  @IsString()
  city: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @IsOptional()
  @IsString()
  documentUrl?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(DonationCategory, { each: true })
  preferredCategories?: DonationCategory[];

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  maxCollectionQuantity?: number;

  @IsOptional()
  @IsString()
  capacityUnit?: string;
}

class UpdateOrganizationProfileDto {
  @IsOptional()
  @IsArray()
  @IsEnum(DonationCategory, { each: true })
  preferredCategories?: DonationCategory[];

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  maxCollectionQuantity?: number | null;

  @IsOptional()
  @IsString()
  capacityUnit?: string | null;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;
}

class VerifyDto {
  @IsEnum(VerificationStatus)
  status: VerificationStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}

@Controller('organizations')
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private service: OrganizationsService) {}

  @Post()
  create(
    @CurrentUser() u: AuthUser,
    @Body() dto: CreateOrganizationDto,
  ) {
    return this.service.create(u.sub, u.role as any, dto);
  }

  @Get('mine')
  mine(@CurrentUser() u: AuthUser) {
    return this.service.mine(u.sub);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  list() {
    return this.service.list();
  }

  @Patch(':id/profile')
  @UseGuards(RolesGuard)
  @Roles('NGO')
  updateProfile(
    @Param('id') id: string,
    @CurrentUser() u: AuthUser,
    @Body() dto: UpdateOrganizationProfileDto,
  ) {
    return this.service.updateProfile(id, u.sub, u.role as any, dto);
  }

  @Patch(':id/verify')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  verify(
    @Param('id') id: string,
    @Body() dto: VerifyDto,
  ) {
    return this.service.verify(id, dto.status, dto.notes);
  }
}
