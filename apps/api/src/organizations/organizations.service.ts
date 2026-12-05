
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  OrganizationType,
  Role,
  VerificationStatus,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, role: Role, dto: any) {
    const type = dto.type as OrganizationType;

    if (
      role !== Role.ADMIN &&
      role !== Role.NGO &&
      role !== Role.DONOR
    ) {
      throw new BadRequestException(
        'Volunteers cannot register organizations',
      );
    }

    if (
      role === Role.NGO &&
      type !== OrganizationType.NGO &&
      type !== OrganizationType.FOOD_BANK
    ) {
      throw new BadRequestException(
        'NGO accounts can only register an NGO or food bank',
      );
    }

    if (
      role === Role.DONOR &&
      type !== OrganizationType.DONOR
    ) {
      throw new BadRequestException(
        'Donor accounts can only register donor organizations',
      );
    }

    return this.prisma.organization.create({
      data: {
        ...dto,
        state: dto.state ?? 'Anambra',
        members: {
          create: {
            userId,
            isPrimary: true,
          },
        },
      },
    });
  }

  list() {
    return this.prisma.organization.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  mine(userId: string) {
    return this.prisma.organization.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
    });
  }

  async verify(
    id: string,
    status: VerificationStatus,
    notes?: string,
  ) {
    const org = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    return this.prisma.organization.update({
      where: { id },
      data: {
        verificationStatus: status,
        verificationNotes: notes,
      },
    });
  }
}
