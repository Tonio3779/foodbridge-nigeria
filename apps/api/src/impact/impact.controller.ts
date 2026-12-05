import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ImpactService } from './impact.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../common/auth';
class VerifyImpactDto { @IsInt() @Min(0) estimatedBeneficiaries: number; @IsOptional() @IsString() measurementNote?: string; }
@Controller('impact') @UseGuards(JwtAuthGuard)
export class ImpactController {
  constructor(private service: ImpactService) {}
  @Get('summary') summary() { return this.service.summary(); }
  @Get('pending') @UseGuards(RolesGuard) @Roles('ADMIN') pending() { return this.service.pending(); }
  @Patch(':id/verify') @UseGuards(RolesGuard) @Roles('ADMIN') verify(@Param('id') id: string, @Body() dto: VerifyImpactDto) { return this.service.verify(id, dto.estimatedBeneficiaries, dto.measurementNote); }
}
