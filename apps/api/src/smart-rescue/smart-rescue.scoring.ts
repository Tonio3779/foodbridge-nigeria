
import { DonationCategory } from '@prisma/client';

export interface DonationForScoring {
  category: DonationCategory;
  availableQuantity: number;
  unit: string;
  city: string;
  state: string;
  collectionDeadline: Date;
  expiryDate?: Date | null;
}

export interface OrganizationForScoring {
  id: string;
  name: string;
  preferredCategories: DonationCategory[];
  maxCollectionQuantity?: number | null;
  capacityUnit?: string | null;
  city: string;
  state: string;
}

export interface ScoringResult {
  score: number;
  categoryScore: number;
  capacityScore: number;
  locationScore: number;
  reasons: string[];
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function calculateUrgency(
  donation: DonationForScoring,
  now: Date = new Date(),
): 'LOW' | 'MEDIUM' | 'HIGH' {
  const deadlines = [
    donation.collectionDeadline,
    donation.expiryDate,
  ].filter((date): date is Date => date instanceof Date);

  const nearestDeadline = Math.min(
    ...deadlines.map((date) => date.getTime()),
  );

  const hoursRemaining =
    (nearestDeadline - now.getTime()) / (1000 * 60 * 60);

  if (hoursRemaining <= 24) return 'HIGH';
  if (hoursRemaining <= 72) return 'MEDIUM';

  return 'LOW';
}

export function scoreOrganizationForDonation(
  donation: DonationForScoring,
  organization: OrganizationForScoring,
): ScoringResult {
  const reasons: string[] = [];

  // 1. Food category compatibility: 40 points.
  let categoryScore = 0;

  if (organization.preferredCategories.length === 0) {
    categoryScore = 20;
    reasons.push('Food category preferences not specified');
  } else if (
    organization.preferredCategories.includes(donation.category)
  ) {
    categoryScore = 40;
    reasons.push('Accepts this food category');
  } else {
    categoryScore = 0;
    reasons.push('Does not list this food category as preferred');
  }

  // 2. Collection capacity: 30 points.
  let capacityScore = 0;

  const hasCapacity =
    organization.maxCollectionQuantity !== null &&
    organization.maxCollectionQuantity !== undefined &&
    organization.capacityUnit !== null &&
    organization.capacityUnit !== undefined;

  if (!hasCapacity) {
    capacityScore = 15;
    reasons.push('Collection capacity not specified');
  } else if (
    normalize(organization.capacityUnit!) !==
    normalize(donation.unit)
  ) {
    capacityScore = 0;
    reasons.push('Collection capacity uses a different unit');
  } else {
    const capacity = Number(organization.maxCollectionQuantity);
    const required = donation.availableQuantity;

    if (capacity >= required) {
      capacityScore = 30;
      reasons.push('Can accommodate the available donation quantity');
    } else if (capacity > 0 && required > 0) {
      capacityScore = Math.round((capacity / required) * 30);
      reasons.push(
        `Can accommodate up to ${capacity} ${donation.unit}`,
      );
    } else {
      capacityScore = 0;
      reasons.push('Insufficient collection capacity');
    }
  }

  // 3. Location suitability: 30 points.
  let locationScore = 0;

  if (
    normalize(organization.city) === normalize(donation.city) &&
    normalize(organization.state) === normalize(donation.state)
  ) {
    locationScore = 30;
    reasons.push('Located in the same city');
  } else if (
    normalize(organization.state) === normalize(donation.state)
  ) {
    locationScore = 20;
    reasons.push('Located in the same state');
  } else {
    locationScore = 5;
    reasons.push('Located outside the donation state');
  }

  const score = Math.min(
    100,
    categoryScore + capacityScore + locationScore,
  );

  return {
    score,
    categoryScore,
    capacityScore,
    locationScore,
    reasons,
    urgency: calculateUrgency(donation),
  };
}
