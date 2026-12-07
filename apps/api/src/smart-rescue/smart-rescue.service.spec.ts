
import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import {
  DonationStatus,
  OrganizationType,
  Role,
  VerificationStatus,
} from '@prisma/client';

import { SmartRescueService } from './smart-rescue.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SmartRescueService', () => {
  let service: SmartRescueService;

  const mockPrisma = {
    foodDonation: {
      findUnique: jest.fn(),
    },
    organization: {
      findMany: jest.fn(),
    },
  };

  const userId = 'donor-user-1';
  const donationId = 'donation-1';

  const mockDonation = {
    id: donationId,
    title: 'Fresh Rice Bags',
    category: 'GRAINS',
    availableQuantity: 100,
    unit: 'kg',
    city: 'Awka',
    state: 'Anambra',
    collectionDeadline: new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ),
    expiryDate: null,
    status: DonationStatus.AVAILABLE,
    donorOrganization: {
      members: [{ userId }],
    },
  };

  const mockOrganization = {
    id: 'ngo-1',
    name: 'Community Care Initiative',
    type: OrganizationType.NGO,
    verificationStatus: VerificationStatus.VERIFIED,
    preferredCategories: ['GRAINS'],
    maxCollectionQuantity: 150,
    capacityUnit: 'kg',
    city: 'Awka',
    state: 'Anambra',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new SmartRescueService(
      mockPrisma as unknown as PrismaService,
    );

    mockPrisma.foodDonation.findUnique.mockResolvedValue(
      mockDonation,
    );

    mockPrisma.organization.findMany.mockResolvedValue([
      mockOrganization,
    ]);
  });

  describe('getRecommendations', () => {
    it('returns recommendations for verified NGOs and food banks', async () => {
      const result = await service.getRecommendations(
        donationId,
        userId,
        Role.DONOR,
      );

      expect(mockPrisma.organization.findMany).toHaveBeenCalledWith({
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

      expect(result.totalEligibleOrganizations).toBe(1);
      expect(result.recommendations).toHaveLength(1);
      expect(result.recommendations[0].organization.name).toBe(
        'Community Care Initiative',
      );
    });

    it('ranks organizations by recommendation score', async () => {
      mockPrisma.organization.findMany.mockResolvedValue([
        {
          ...mockOrganization,
          id: 'ngo-2',
          name: 'Distant NGO',
          city: 'Lagos',
          state: 'Lagos',
          preferredCategories: [],
        },
        mockOrganization,
      ]);

      const result = await service.getRecommendations(
        donationId,
        userId,
        Role.DONOR,
      );

      expect(result.recommendations[0].organization.id).toBe(
        'ngo-1',
      );

      expect(result.recommendations[0].score).toBeGreaterThan(
        result.recommendations[1].score,
      );
    });

    it('allows an admin to view recommendations', async () => {
      const result = await service.getRecommendations(
        donationId,
        'admin-user',
        Role.ADMIN,
      );

      expect(result.totalEligibleOrganizations).toBe(1);
    });

    it('rejects users who do not belong to the donor organization', async () => {
      await expect(
        service.getRecommendations(
          donationId,
          'another-user',
          Role.DONOR,
        ),
      ).rejects.toThrow(ForbiddenException);

      expect(
        mockPrisma.organization.findMany,
      ).not.toHaveBeenCalled();
    });

    it('rejects a donation that does not exist', async () => {
      mockPrisma.foodDonation.findUnique.mockResolvedValue(null);

      await expect(
        service.getRecommendations(
          donationId,
          userId,
          Role.DONOR,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('rejects donations that are not active', async () => {
      mockPrisma.foodDonation.findUnique.mockResolvedValue({
        ...mockDonation,
        status: DonationStatus.COMPLETED,
      });

      await expect(
        service.getRecommendations(
          donationId,
          userId,
          Role.DONOR,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('rejects donations with a past collection deadline', async () => {
      mockPrisma.foodDonation.findUnique.mockResolvedValue({
        ...mockDonation,
        collectionDeadline: new Date(Date.now() - 1000),
      });

      await expect(
        service.getRecommendations(
          donationId,
          userId,
          Role.DONOR,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('rejects donations whose food has expired', async () => {
      mockPrisma.foodDonation.findUnique.mockResolvedValue({
        ...mockDonation,
        expiryDate: new Date(Date.now() - 1000),
      });

      await expect(
        service.getRecommendations(
          donationId,
          userId,
          Role.DONOR,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('returns an empty recommendation list when no verified organizations qualify', async () => {
      mockPrisma.organization.findMany.mockResolvedValue([]);

      const result = await service.getRecommendations(
        donationId,
        userId,
        Role.DONOR,
      );

      expect(result.totalEligibleOrganizations).toBe(0);
      expect(result.recommendations).toEqual([]);
    });
  });
});
