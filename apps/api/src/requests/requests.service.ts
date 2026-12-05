
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  DonationStatus,
  RequestStatus,
  Role,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, role: Role, dto: any) {
    if (role !== Role.NGO) {
      throw new BadRequestException(
        'Only NGO accounts can request donations',
      );
    }

    const ngo = await this.prisma.organization.findFirst({
      where: {
        id: dto.ngoOrganizationId,
        members: {
          some: { userId },
        },
        type: {
          in: ['NGO', 'FOOD_BANK'],
        },
        verificationStatus: 'VERIFIED',
      },
    });

    if (!ngo) {
      throw new BadRequestException(
        'A verified NGO or food bank membership is required',
      );
    }

    const donation = await this.prisma.foodDonation.findUnique({
      where: { id: dto.donationId },
    });

    if (
      !donation ||
      (donation.status !== DonationStatus.AVAILABLE &&
        donation.status !== DonationStatus.PARTIALLY_RESERVED) ||
      donation.collectionDeadline <= new Date()
    ) {
      throw new BadRequestException(
        'This donation is no longer available',
      );
    }

    const qty = Number(dto.requestedQuantity);

    if (
      !Number.isFinite(qty) ||
      qty <= 0 ||
      qty > Number(donation.availableQuantity)
    ) {
      throw new BadRequestException(
        'Requested quantity exceeds available quantity',
      );
    }

    return this.prisma.donationRequest.create({
      data: {
        donationId: dto.donationId,
        ngoOrganizationId: dto.ngoOrganizationId,
        requestedQuantity: qty,
        message: dto.message,
      },
    });
  }

  async decide(
    userId: string,
    role: Role,
    id: string,
    status: RequestStatus,
    decisionNote?: string,
  ) {
    if (role !== Role.DONOR && role !== Role.ADMIN) {
      throw new BadRequestException(
        'Only the donor can decide this request',
      );
    }

    if (
      status !== RequestStatus.APPROVED &&
      status !== RequestStatus.REJECTED
    ) {
      throw new BadRequestException('Invalid decision');
    }

    return this.prisma.$transaction(async (tx) => {
      const req = await tx.donationRequest.findUnique({
        where: { id },
        include: {
          donation: {
            include: {
              donorOrganization: {
                include: {
                  members: true,
                },
              },
            },
          },
        },
      });

      if (!req) {
        throw new NotFoundException('Request not found');
      }

      if (
        role !== Role.ADMIN &&
        !req.donation.donorOrganization.members.some(
          (m) => m.userId === userId,
        )
      ) {
        throw new BadRequestException(
          'You cannot decide this request',
        );
      }

      if (req.status !== RequestStatus.PENDING) {
        throw new BadRequestException(
          'This request has already been processed',
        );
      }

      if (status === RequestStatus.REJECTED) {
        return tx.donationRequest.update({
          where: { id },
          data: { status, decisionNote },
        });
      }

      const changed = await tx.foodDonation.updateMany({
        where: {
          id: req.donationId,
          availableQuantity: {
            gte: req.requestedQuantity,
          },
          status: {
            in: [
              DonationStatus.AVAILABLE,
              DonationStatus.PARTIALLY_RESERVED,
            ],
          },
        },
        data: {
          availableQuantity: {
            decrement: req.requestedQuantity,
          },
        },
      });

      if (changed.count !== 1) {
        throw new BadRequestException(
          'Not enough quantity remains to approve this request',
        );
      }

      const updatedDonation =
        await tx.foodDonation.findUnique({
          where: { id: req.donationId },
        });

      const nextStatus =
        Number(updatedDonation!.availableQuantity) === 0
          ? DonationStatus.FULLY_RESERVED
          : DonationStatus.PARTIALLY_RESERVED;

      await tx.foodDonation.update({
        where: { id: req.donationId },
        data: { status: nextStatus },
      });

      const updated = await tx.donationRequest.update({
        where: { id },
        data: { status, decisionNote },
        include: {
          donation: true,
          ngoOrganization: true,
        },
      });

      await tx.collection.create({
        data: { requestId: id },
      });

      return updated;
    });
  }

  async mine(userId: string, role: Role) {
    if (role === Role.ADMIN) {
      return this.prisma.donationRequest.findMany({
        include: {
          donation: true,
          ngoOrganization: true,
          collection: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === Role.NGO) {
      return this.prisma.donationRequest.findMany({
        where: {
          ngoOrganization: {
            members: {
              some: { userId },
            },
          },
        },
        include: {
          donation: true,
          ngoOrganization: true,
          collection: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return this.prisma.donationRequest.findMany({
      where: {
        donation: {
          donorOrganization: {
            members: {
              some: { userId },
            },
          },
        },
      },
      include: {
        donation: true,
        ngoOrganization: true,
        collection: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
