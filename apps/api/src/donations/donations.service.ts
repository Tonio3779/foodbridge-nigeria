import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DonationStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class DonationsService {
  constructor(private prisma: PrismaService) {}
  async create(userId: string, role: Role, dto: any) {
    if (role !== Role.DONOR && role !== Role.ADMIN) throw new BadRequestException('Only donors can publish donations');
    const org = await this.prisma.organization.findFirst({ where: { id: dto.donorOrganizationId, members: { some: { userId } }, type: 'DONOR' } });
    if (!org && role !== Role.ADMIN) throw new BadRequestException('You are not a member of this donor organization');
    const qty = Number(dto.quantity);
    if (!Number.isFinite(qty) || qty <= 0) throw new BadRequestException('Quantity must be greater than zero');
    if (new Date(dto.collectionDeadline) <= new Date()) throw new BadRequestException('Collection deadline must be in the future');
    if (dto.expiryDate && new Date(dto.expiryDate) < new Date()) throw new BadRequestException('Expired food cannot be listed');
    return this.prisma.foodDonation.create({ data: { ...dto, quantity: qty, availableQuantity: qty, preparedAt: dto.preparedAt ? new Date(dto.preparedAt) : undefined, expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined, collectionDeadline: new Date(dto.collectionDeadline), state: dto.state ?? 'Anambra' } });
  }
  list(query: any) {
    const where: any = { status: { in: [DonationStatus.AVAILABLE, DonationStatus.PARTIALLY_RESERVED] }, collectionDeadline: { gt: new Date() } };
    if (query.category) where.category = query.category;
    if (query.city) where.city = { contains: query.city, mode: 'insensitive' };
    if (query.search) where.OR = [{ title: { contains: query.search, mode: 'insensitive' } }, { description: { contains: query.search, mode: 'insensitive' } }];
    return this.prisma.foodDonation.findMany({ where, include: { donorOrganization: { select: { id: true, name: true, city: true } } }, orderBy: { createdAt: 'desc' }, take: Math.min(Number(query.limit) || 50, 100) });
  }
  async mine(userId: string) { return this.prisma.foodDonation.findMany({ where: { donorOrganization: { members: { some: { userId } } } }, include: { requests: true }, orderBy: { createdAt: 'desc' } }); }
  async withdraw(userId: string, role: Role, id: string) {
    const donation = await this.prisma.foodDonation.findUnique({ where: { id }, include: { donorOrganization: { include: { members: true } } } });
    if (!donation) throw new NotFoundException('Donation not found');
    if (role !== Role.ADMIN && !donation.donorOrganization.members.some(m => m.userId === userId)) throw new BadRequestException('You cannot manage this donation');
    if (donation.status === DonationStatus.COMPLETED) throw new BadRequestException('Completed donations cannot be withdrawn');
    return this.prisma.foodDonation.update({ where: { id }, data: { status: DonationStatus.WITHDRAWN } });
  }
}
