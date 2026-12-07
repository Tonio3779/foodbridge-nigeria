import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ImpactService } from './impact.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../common/auth';

class VerifyImpactDto {
  @IsInt() @Min(0) estimatedBeneficiaries: number;
  @IsOptional() @IsString() measurementNote?: string;
}

class UpdateBeneficiariesDto {
  @IsInt() @Min(0) estimatedBeneficiaries: number;
}

@Controller('impact')
@UseGuards(JwtAuthGuard)
export class ImpactController {
  constructor(private service: ImpactService) {}

  @Get('summary')
  summary() { return this.service.summary(); }

  @Get('pending')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  pending() { return this.service.pending(); }

  @Get('verified')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  verified() { return this.service.verified(); }

  @Patch(':id/verify')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  verify(@Param('id') id: string, @Body() dto: VerifyImpactDto) {
    return this.service.verify(id, dto.estimatedBeneficiaries, dto.measurementNote);
  }

  @Patch(':id/beneficiaries')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  updateBeneficiaries(@Param('id') id: string, @Body() dto: UpdateBeneficiariesDto) {
    return this.service.updateBeneficiaries(id, dto.estimatedBeneficiaries);
  }
}
