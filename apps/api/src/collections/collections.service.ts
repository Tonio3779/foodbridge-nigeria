import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CollectionStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CollectionsService {
  constructor(private prisma: PrismaService) {}

  list(userId: string, role: Role) {
    const where: any = {};
    if (role === Role.NGO) where.request = { ngoOrganization: { members: { some: { userId } } } };
    if (role === Role.DONOR) where.request = { donation: { donorOrganization: { members: { some: { userId } } } } };
    if (role === Role.VOLUNTEER) where.assignments = { some: { volunteerId: userId } };

    return this.prisma.collection.findMany({
      where,
      include: {
        request: { include: { donation: true, ngoOrganization: true } },
        assignments: { include: { volunteer: { select: { id: true, fullName: true, phone: true } } } },
        impact: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async listVolunteers(role: Role) {
    if (role !== Role.ADMIN && role !== Role.DONOR) {
      throw new ForbiddenException('Only administrators and donors can view available volunteers');
    }

    return this.prisma.user.findMany({
      where: { role: Role.VOLUNTEER, isActive: true },
      select: { id: true, fullName: true, phone: true },
      orderBy: { fullName: 'asc' },
    });
  }

  async updateStatus(userId: string, role: Role, id: string, status: CollectionStatus, notes?: string) {
    const c = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        assignments: true,
        request: {
          include: {
            donation: { include: { donorOrganization: { include: { members: true } } } },
            ngoOrganization: { include: { members: true } },
          },
        },
      },
    });

    if (!c) throw new NotFoundException('Collection not found');

    const isParty =
      c.request.donation.donorOrganization.members.some(m => m.userId === userId) ||
      c.request.ngoOrganization.members.some(m => m.userId === userId);

    const isAssigned = c.assignments.some(a => a.volunteerId === userId);

    if (role !== Role.ADMIN && !isParty && !isAssigned) {
      throw new BadRequestException('You are not authorized to update this collection');
    }

    if (role === Role.VOLUNTEER && !isAssigned) {
      throw new BadRequestException('You are not assigned to this collection');
    }

    const allowed: Record<string, string[]> = {
      SCHEDULED: ['ASSIGNED', 'CANCELLED'],
      ASSIGNED: ['PICKED_UP', 'CANCELLED'],
      PICKED_UP: ['DELIVERED', 'CANCELLED'],
      DELIVERED: ['COMPLETED'],
      COMPLETED: [],
      CANCELLED: [],
    };

    if (!allowed[c.status].includes(status)) {
      throw new BadRequestException(`Cannot move collection from ${c.status} to ${status}`);
    }

    return this.prisma.$transaction(async tx => {
      const updated = await tx.collection.update({
        where: { id },
        data: {
          status,
          pickupNotes: notes ?? c.pickupNotes,
          ...(status === CollectionStatus.COMPLETED ? { completedAt: new Date() } : {}),
        },
      });

      if (status === CollectionStatus.COMPLETED) {
        await tx.donationRequest.update({
          where: { id: c.requestId },
          data: { status: 'FULFILLED' },
        });

        const remaining = Number(c.request.donation.availableQuantity);

        const outstandingApproved = await tx.donationRequest.count({
          where: {
            donationId: c.request.donationId,
            status: 'APPROVED',
          },
        });

        const nextDonationStatus =
          remaining > 0
            ? 'PARTIALLY_RESERVED'
            : outstandingApproved > 0
              ? 'FULLY_RESERVED'
              : 'COMPLETED';

        await tx.foodDonation.update({
          where: { id: c.request.donationId },
          data: { status: nextDonationStatus },
        });

        await tx.impactRecord.upsert({
          where: { collectionId: id },
          update: {},
          create: {
            collectionId: id,
            quantityRedistributed: c.request.requestedQuantity,
            unit: c.request.donation.unit,
            estimatedBeneficiaries: 0,
            verified: false,
            measurementNote: 'Awaiting administrator verification',
          },
        });
      }

      return updated;
    });
  }

  async resetAccidentalPickup(role: Role, id: string) {
    if (role !== Role.ADMIN) {
      throw new ForbiddenException('Only administrators can correct an accidental pickup status');
    }

    const collection = await this.prisma.collection.findUnique({ where: { id } });
    if (!collection) throw new NotFoundException('Collection not found');

    if (collection.status !== CollectionStatus.PICKED_UP) {
      throw new BadRequestException('Only a collection marked PICKED_UP can be reset to ASSIGNED');
    }

    // Keep the existing volunteer assignment and all collection details unchanged.
    return this.prisma.collection.update({
      where: { id },
      data: { status: CollectionStatus.ASSIGNED },
    });
  }

  async assign(userId: string, role: Role, collectionId: string, volunteerId: string) {
    if (role !== Role.ADMIN && role !== Role.DONOR) {
      throw new ForbiddenException('Only administrators or donors can assign volunteers');
    }

    const collection = await this.prisma.collection.findUnique({
      where: { id: collectionId },
      include: {
        assignments: true,
        request: {
          include: {
            donation: {
              include: {
                donorOrganization: { include: { members: true } },
              },
            },
          },
        },
      },
    });

    if (!collection) throw new NotFoundException('Collection not found');

    if (
      role === Role.DONOR &&
      !collection.request.donation.donorOrganization.members.some(m => m.userId === userId)
    ) {
      throw new ForbiddenException('You cannot manage this collection');
    }

    if (
      collection.status !== CollectionStatus.SCHEDULED &&
      collection.status !== CollectionStatus.ASSIGNED
    ) {
      throw new BadRequestException('A volunteer can only be assigned before pickup begins');
    }

    const volunteer = await this.prisma.user.findUnique({
      where: { id: volunteerId },
    });

    if (!volunteer || volunteer.role !== Role.VOLUNTEER || !volunteer.isActive) {
      throw new BadRequestException('Active volunteer account not found');
    }

    return this.prisma.$transaction(async tx => {
      const assignment = await tx.volunteerAssignment.upsert({
        where: {
          collectionId_volunteerId: { collectionId, volunteerId },
        },
        update: { status: 'ASSIGNED' },
        create: { collectionId, volunteerId },
      });

      await tx.collection.update({
        where: { id: collectionId },
        data: { status: CollectionStatus.ASSIGNED },
      });

      return assignment;
    });
  }
}
