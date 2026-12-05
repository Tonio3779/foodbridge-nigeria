import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class ImpactService {
  constructor(private prisma: PrismaService) {}
  async summary() {
    const [completed, donations, organizations, requests, impact] = await Promise.all([
      this.prisma.collection.count({ where: { status: 'COMPLETED' } }),
      this.prisma.foodDonation.aggregate({ _sum: { quantity: true }, _count: { id: true } }),
      this.prisma.organization.count({ where: { verificationStatus: 'VERIFIED' } }),
      this.prisma.donationRequest.count({ where: { status: 'FULFILLED' } }),
      this.prisma.impactRecord.aggregate({ _sum: { quantityRedistributed: true, estimatedBeneficiaries: true }, where: { verified: true } }),
    ]);
    return { completedCollections: completed, donationListings: donations._count.id, verifiedOrganizations: organizations, fulfilledRequests: requests, verifiedQuantityRedistributed: impact._sum.quantityRedistributed ?? 0, verifiedEstimatedBeneficiaries: impact._sum.estimatedBeneficiaries ?? 0, note: 'Redistributed quantity and beneficiary figures include verified impact records only.' };
  }
  pending() { return this.prisma.impactRecord.findMany({ where: { verified: false }, include: { collection: { include: { request: { include: { donation: true, ngoOrganization: true } } } } }, orderBy: { createdAt: 'desc' } }); }
  async verify(id: string, estimatedBeneficiaries: number, measurementNote?: string) {
    const record = await this.prisma.impactRecord.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Impact record not found');
    return this.prisma.impactRecord.update({ where: { id }, data: { verified: true, estimatedBeneficiaries, measurementNote } });
  }
}
