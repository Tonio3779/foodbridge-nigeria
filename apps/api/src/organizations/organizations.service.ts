import {
  BadRequestException,
  ForbiddenException,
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

    const isNgo =
      type === OrganizationType.NGO ||
      type === OrganizationType.FOOD_BANK;

    const hasQuantity =
      dto.maxCollectionQuantity !== undefined &&
      dto.maxCollectionQuantity !== null;

    const hasUnit =
      typeof dto.capacityUnit === 'string' &&
      dto.capacityUnit.trim().length > 0;

    if (!isNgo && (
      (dto.preferredCategories?.length ?? 0) > 0 ||
      hasQuantity ||
      hasUnit
    )) {
      throw new BadRequestException(
        'Only NGOs and food banks can provide matching preferences',
      );
    }

    if (hasQuantity) {
      const quantity = Number(dto.maxCollectionQuantity);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new BadRequestException(
          'Maximum collection quantity must be greater than zero',
        );
      }
    }

    if (hasQuantity !== hasUnit) {
      throw new BadRequestException(
        'Collection quantity and capacity unit must be provided together',
      );
    }

    if (hasUnit && dto.capacityUnit.trim().length > 30) {
      throw new BadRequestException(
        'Capacity unit cannot exceed 30 characters',
      );
    }

    return this.prisma.organization.create({
      data: {
        name: dto.name,
        type,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        city: dto.city,
        state: dto.state ?? 'Anambra',
        registrationNumber: dto.registrationNumber,
        documentUrl: dto.documentUrl,
        preferredCategories: isNgo
          ? dto.preferredCategories ?? []
          : [],
        maxCollectionQuantity: isNgo && hasQuantity
          ? Number(dto.maxCollectionQuantity)
          : null,
        capacityUnit: isNgo && hasUnit
          ? dto.capacityUnit.trim().toLowerCase()
          : null,
        members: {
          create: {
            userId,
            isPrimary: true,
          },
        },
      },
    });
  }

  async updateProfile(
    id: string,
    userId: string,
    role: Role,
    dto: any,
  ) {
    if (role !== Role.NGO) {
      throw new ForbiddenException(
        'Only NGO accounts can update NGO and food bank matching profiles',
      );
    }

    const org = await this.prisma.organization.findFirst({
      where: {
        id,
        members: { some: { userId } },
      },
    });

    if (!org) {
      throw new NotFoundException(
        'Organization not found or you are not a member',
      );
    }

    if (
      org.type !== OrganizationType.NGO &&
      org.type !== OrganizationType.FOOD_BANK
    ) {
      throw new BadRequestException(
        'Only NGOs and food banks can update matching preferences',
      );
    }

    const hasQuantity = Object.prototype.hasOwnProperty.call(
      dto,
      'maxCollectionQuantity',
    );
    const hasUnit = Object.prototype.hasOwnProperty.call(
      dto,
      'capacityUnit',
    );

    if (hasQuantity !== hasUnit) {
      throw new BadRequestException(
        'Collection quantity and capacity unit must be updated together',
      );
    }

    let capacityQuantity: number | null | undefined;
    let capacityUnit: string | null | undefined;

    if (hasQuantity && hasUnit) {
      const quantityProvided =
        dto.maxCollectionQuantity !== null &&
        dto.maxCollectionQuantity !== undefined &&
        dto.maxCollectionQuantity !== '';
      const unitProvided =
        typeof dto.capacityUnit === 'string' &&
        dto.capacityUnit.trim().length > 0;

      if (quantityProvided !== unitProvided) {
        throw new BadRequestException(
          'Enter both a maximum collection quantity and its unit, or clear both',
        );
      }

      if (quantityProvided) {
        const quantity = Number(dto.maxCollectionQuantity);
        if (!Number.isFinite(quantity) || quantity <= 0) {
          throw new BadRequestException(
            'Maximum collection quantity must be greater than zero',
          );
        }
        if (dto.capacityUnit.trim().length > 30) {
          throw new BadRequestException(
            'Capacity unit cannot exceed 30 characters',
          );
        }
        capacityQuantity = quantity;
        capacityUnit = dto.capacityUnit.trim().toLowerCase();
      } else {
        capacityQuantity = null;
        capacityUnit = null;
      }
    }

    return this.prisma.organization.update({
      where: { id },
      data: {
        ...(dto.preferredCategories !== undefined
          ? { preferredCategories: dto.preferredCategories }
          : {}),
        ...(hasQuantity ? { maxCollectionQuantity: capacityQuantity } : {}),
        ...(hasUnit ? { capacityUnit } : {}),
        ...(dto.city !== undefined ? { city: dto.city.trim() } : {}),
        ...(dto.state !== undefined ? { state: dto.state.trim() } : {}),
      },
    });
  }

  list() {
    return this.prisma.organization.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  mine(userId: string) {
    return this.prisma.organization.findMany({
      where: { members: { some: { userId } } },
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
