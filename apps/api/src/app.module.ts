
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { PrismaService } from './prisma/prisma.service';
import { JwtAuthGuard, RolesGuard } from './common/auth';

import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtStrategy } from './auth/jwt.strategy';

import { OrganizationsController } from './organizations/organizations.controller';
import { OrganizationsService } from './organizations/organizations.service';

import { DonationsController } from './donations/donations.controller';
import { DonationsService } from './donations/donations.service';

import { RequestsController } from './requests/requests.controller';
import { RequestsService } from './requests/requests.service';

import { CollectionsController } from './collections/collections.controller';
import { CollectionsService } from './collections/collections.service';

import { ImpactController } from './impact/impact.controller';
import { ImpactService } from './impact/impact.service';

import { SmartRescueController } from './smart-rescue/smart-rescue.controller';
import { SmartRescueService } from './smart-rescue/smart-rescue.service';

@Module({
  imports: [
    JwtModule.register({
      secret:
        process.env.JWT_SECRET ??
        'development-only-change-me-please-123456',
      signOptions: {
        expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
      },
    }),
  ],

  controllers: [
    AuthController,
    OrganizationsController,
    DonationsController,
    RequestsController,
    CollectionsController,
    ImpactController,
    SmartRescueController,
  ],

  providers: [
    PrismaService,
    JwtAuthGuard,
    RolesGuard,
    AuthService,
    JwtStrategy,
    OrganizationsService,
    DonationsService,
    RequestsService,
    CollectionsService,
    ImpactService,
    SmartRescueService,
  ],
})
export class AppModule {}
