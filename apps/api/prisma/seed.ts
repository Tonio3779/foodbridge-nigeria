import { PrismaClient, Role, OrganizationType, VerificationStatus, DonationCategory } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
  const passwordHash = await bcrypt.hash('FoodBridge123!', 12);
  const admin = await prisma.user.upsert({ where: { email: 'admin@foodbridge.local' }, update: {}, create: { fullName: 'FoodBridge Administrator', email: 'admin@foodbridge.local', passwordHash, role: Role.ADMIN } });
  const donor = await prisma.user.upsert({ where: { email: 'donor@foodbridge.local' }, update: {}, create: { fullName: 'Sample Donor', email: 'donor@foodbridge.local', passwordHash, role: Role.DONOR } });
  const ngo = await prisma.user.upsert({ where: { email: 'ngo@foodbridge.local' }, update: {}, create: { fullName: 'Sample NGO Coordinator', email: 'ngo@foodbridge.local', passwordHash, role: Role.NGO } });
  const donorOrg = await prisma.organization.upsert({ where: { id: '11111111-1111-4111-8111-111111111111' }, update: {}, create: { id: '11111111-1111-4111-8111-111111111111', name: 'Anambra Fresh Foods', type: OrganizationType.DONOR, address: 'Awka, Anambra State', city: 'Awka', state: 'Anambra', verificationStatus: VerificationStatus.VERIFIED, members: { create: { userId: donor.id, isPrimary: true } } } });
  const ngoOrg = await prisma.organization.upsert({ where: { id: '22222222-2222-4222-8222-222222222222' }, update: {}, create: { id: '22222222-2222-4222-8222-222222222222', name: 'Community Care Initiative', type: OrganizationType.NGO, address: 'Nnewi, Anambra State', city: 'Nnewi', state: 'Anambra', verificationStatus: VerificationStatus.VERIFIED, members: { create: { userId: ngo.id, isPrimary: true } } } });
  await prisma.foodDonation.upsert({ where: { id: '33333333-3333-4333-8333-333333333333' }, update: {}, create: { id: '33333333-3333-4333-8333-333333333333', donorOrganizationId: donorOrg.id, title: 'Fresh rice bags', description: 'Clean, sealed bags of locally sourced rice available for community redistribution.', category: DonationCategory.GRAINS, quantity: 100, availableQuantity: 100, unit: 'kg', storageRequirements: 'Keep dry and covered', packagingDetails: 'Sealed 5kg bags', collectionDeadline: new Date(Date.now()+5*86400000), pickupAddress: 'Awka Main Market, Awka', city: 'Awka', state: 'Anambra' } });
  console.log({ admin: admin.email, donor: donor.email, ngo: ngo.email, donorOrg: donorOrg.name, ngoOrg: ngoOrg.name });
}
main().finally(() => prisma.$disconnect());
