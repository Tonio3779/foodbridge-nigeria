import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { CollectionStatus, Role } from '@prisma/client';
import { CollectionsService } from './collections.service';
import { AuthUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../common/auth';

class UpdateCollectionDto {
  @IsEnum(CollectionStatus) status: CollectionStatus;
  @IsOptional() @IsString() notes?: string;
}
class AssignDto { @IsUUID() volunteerId: string; }

@Controller('collections')
@UseGuards(JwtAuthGuard)
export class CollectionsController {
  constructor(private service: CollectionsService) {}

  @Get()
  list(@CurrentUser() u: AuthUser) { return this.service.list(u.sub, u.role as any); }

  @Get('volunteers')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'DONOR')
  volunteers(@CurrentUser() u: AuthUser) { return this.service.listVolunteers(u.role as any); }

  @Patch(':id/status')
  update(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: UpdateCollectionDto) {
    return this.service.updateStatus(u.sub, u.role as any, id, dto.status, dto.notes);
  }

  @Patch(':id/reset-pickup')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  resetPickup(@CurrentUser() u: AuthUser, @Param('id') id: string) {
    return this.service.resetAccidentalPickup(u.role as Role, id);
  }

  @Post(':id/assign')
  assign(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: AssignDto) {
    return this.service.assign(u.sub, u.role as any, id, dto.volunteerId);
  }
}
