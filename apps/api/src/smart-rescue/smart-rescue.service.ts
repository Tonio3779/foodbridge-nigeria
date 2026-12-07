
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  DonationStatus,
  OrganizationType,
  Role,
  VerificationStatus,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import {
  scoreOrganizationForDonation,
  DonationForScoring,
  OrganizationForScoring,
} from './smart-rescue.scoring';

@Injectable()
export class SmartRescueService {
  constructor(private prisma: PrismaService) {}

  async getRecommendations(
    donationId: string,
    userId: string,
    role: Role,
  ) {
    const donation = await this.prisma.foodDonation.findUnique({
      where: { id: donationId },
      include: {
        donorOrganization: {
          include: {
            members: {
              select: {
                userId: true,
              },
            },
          },
        },
      },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    // Only the donor organization owner or an admin can
    // request recommendations for this donation.
    const isOwner = donation.donorOrganization.members.some(
      (member) => member.userId === userId,
    );

    if (role !== Role.ADMIN && !isOwner) {
      throw new ForbiddenException(
        'You cannot view recommendations for this donation',
      );
    }

    // Recommendations are only useful for active donations.
    if (
      donation.status !== DonationStatus.AVAILABLE &&
      donation.status !== DonationStatus.PARTIALLY_RESERVED
    ) {
      throw new NotFoundException(
        'Recommendations are unavailable for this donation',
      );
    }

    const now = new Date();

    // Do not recommend organizations for donations whose
    // collection deadline has passed.
    if (donation.collectionDeadline <= now) {
      throw new NotFoundException(
        'The collection deadline for this donation has passed',
      );
    }

    // Do not recommend expired food.
    if (donation.expiryDate && donation.expiryDate <= now) {
      throw new NotFoundException(
        'Recommendations are unavailable for expired food',
      );
    }

    // Only verified NGOs and food banks are eligible.
    const organizations =
      await this.prisma.organization.findMany({
        where: {
          type: {
            in: [
              OrganizationType.NGO,
              OrganizationType.FOOD_BANK,
            ],
          },
          verificationStatus: VerificationStatus.VERIFIED,
        },
      });

    const donationForScoring: DonationForScoring = {
      category: donation.category,
      availableQuantity: Number(donation.availableQuantity),
      unit: donation.unit,
      city: donation.city,
      state: donation.state,
      collectionDeadline: donation.collectionDeadline,
      expiryDate: donation.expiryDate,
    };

    // Score and rank eligible organizations.
    const recommendations = organizations.map((org) => {
      const organizationForScoring: OrganizationForScoring = {
        id: org.id,
        name: org.name,
        preferredCategories: org.preferredCategories,
        maxCollectionQuantity: org.maxCollectionQuantity
          ? Number(org.maxCollectionQuantity)
          : null,
        capacityUnit: org.capacityUnit,
        city: org.city,
        state: org.state,
      };

      const result = scoreOrganizationForDonation(
        donationForScoring,
        organizationForScoring,
      );

      return {
        organization: {
          id: org.id,
          name: org.name,
          type: org.type,
          city: org.city,
          state: org.state,
          verificationStatus: org.verificationStatus,
        },
        score: result.score,
        categoryScore: result.categoryScore,
        capacityScore: result.capacityScore,
        locationScore: result.locationScore,
        urgency: result.urgency,
        reasons: result.reasons,
      };
    });

    recommendations.sort((a, b) => b.score - a.score);

    return {
      donation: {
        id: donation.id,
        title: donation.title,
        category: donation.category,
        availableQuantity: Number(donation.availableQuantity),
        unit: donation.unit,
        city: donation.city,
        state: donation.state,
        collectionDeadline: donation.collectionDeadline,
      },
      totalEligibleOrganizations: recommendations.length,
      recommendations,
    };
  }
}
