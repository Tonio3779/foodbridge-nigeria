
import { DonationCategory } from '@prisma/client';

import {
  calculateUrgency,
  scoreOrganizationForDonation,
  DonationForScoring,
  OrganizationForScoring,
} from './smart-rescue.scoring';

describe('Smart Rescue Scoring Engine', () => {
  const now = new Date('2026-12-06T12:00:00Z');

  const donation: DonationForScoring = {
    category: DonationCategory.GRAINS,
    availableQuantity: 100,
    unit: 'kg',
    city: 'Awka',
    state: 'Anambra',
    collectionDeadline: new Date('2026-12-09T12:00:00Z'),
    expiryDate: null,
  };

  const organization: OrganizationForScoring = {
    id: 'ngo-1',
    name: 'Community Care Initiative',
    preferredCategories: [DonationCategory.GRAINS],
    maxCollectionQuantity: 150,
    capacityUnit: 'kg',
    city: 'Awka',
    state: 'Anambra',
  };

  describe('Category compatibility', () => {
    it('awards 40 points for a preferred food category', () => {
      const result = scoreOrganizationForDonation(
        donation,
        organization,
      );

      expect(result.categoryScore).toBe(40);
      expect(result.reasons).toContain(
        'Accepts this food category',
      );
    });

    it('awards 20 points when preferences are not specified', () => {
      const result = scoreOrganizationForDonation(donation, {
        ...organization,
        preferredCategories: [],
      });

      expect(result.categoryScore).toBe(20);
    });

    it('awards zero category points for an incompatible category', () => {
      const result = scoreOrganizationForDonation(donation, {
        ...organization,
        preferredCategories: [DonationCategory.PRODUCE],
      });

      expect(result.categoryScore).toBe(0);
    });
  });

  describe('Collection capacity', () => {
    it('awards 30 points when capacity covers the donation', () => {
      const result = scoreOrganizationForDonation(
        donation,
        organization,
      );

      expect(result.capacityScore).toBe(30);
    });

    it('awards partial points when capacity is smaller', () => {
      const result = scoreOrganizationForDonation(donation, {
        ...organization,
        maxCollectionQuantity: 50,
      });

      expect(result.capacityScore).toBe(15);
    });

    it('does not compare incompatible measurement units', () => {
      const result = scoreOrganizationForDonation(donation, {
        ...organization,
        capacityUnit: 'crates',
      });

      expect(result.capacityScore).toBe(0);
    });

    it('awards 15 points when capacity is not specified', () => {
      const result = scoreOrganizationForDonation(donation, {
        ...organization,
        maxCollectionQuantity: null,
        capacityUnit: null,
      });

      expect(result.capacityScore).toBe(15);
    });
  });

  describe('Location suitability', () => {
    it('awards 30 points for the same city and state', () => {
      const result = scoreOrganizationForDonation(
        donation,
        organization,
      );

      expect(result.locationScore).toBe(30);
    });

    it('awards 20 points for the same state but another city', () => {
      const result = scoreOrganizationForDonation(donation, {
        ...organization,
        city: 'Nnewi',
      });

      expect(result.locationScore).toBe(20);
    });

    it('awards 5 points for another state', () => {
      const result = scoreOrganizationForDonation(donation, {
        ...organization,
        state: 'Delta',
      });

      expect(result.locationScore).toBe(5);
    });
  });

  describe('Recommendation score', () => {
    it('calculates a perfect score of 100', () => {
      const result = scoreOrganizationForDonation(
        donation,
        organization,
      );

      expect(result.score).toBe(100);
    });

    it('does not exceed 100 points', () => {
      const result = scoreOrganizationForDonation(
        donation,
        organization,
      );

      expect(result.score).toBeLessThanOrEqual(100);
    });
  });

  describe('Donation urgency', () => {
    it('classifies donations with 24 hours or less as HIGH', () => {
      const result = calculateUrgency(
        {
          ...donation,
          collectionDeadline: new Date(
            '2026-12-07T00:00:00Z',
          ),
        },
        now,
      );

      expect(result).toBe('HIGH');
    });

    it('classifies donations within 72 hours as MEDIUM', () => {
      const result = calculateUrgency(
        {
          ...donation,
          collectionDeadline: new Date(
            '2026-12-08T12:00:00Z',
          ),
        },
        now,
      );

      expect(result).toBe('MEDIUM');
    });

    it('classifies donations beyond 72 hours as LOW', () => {
      const result = calculateUrgency(
        {
          ...donation,
          collectionDeadline: new Date(
            '2026-12-09T13:00:00Z',
          ),
        },
        now,
      );

      expect(result).toBe('LOW');
    });

    it('uses the earlier expiry date when it comes before collection deadline', () => {
      const result = calculateUrgency(
        {
          ...donation,
          expiryDate: new Date('2026-12-07T00:00:00Z'),
        },
        now,
      );

      expect(result).toBe('HIGH');
    });
  });
});
