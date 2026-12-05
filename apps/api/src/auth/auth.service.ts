import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}
  async register(input: { fullName: string; email: string; password: string; phone?: string; role?: Role }) {
    const email = input.email.toLowerCase().trim();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new BadRequestException('An account with this email already exists');
    if (input.role === Role.ADMIN) throw new BadRequestException('Admin accounts cannot be self-registered');
    const user = await this.prisma.user.create({ data: { fullName: input.fullName, email, phone: input.phone, passwordHash: await bcrypt.hash(input.password, 12), role: input.role ?? Role.NGO } });
    return this.issue(user);
  }
  async login(emailInput: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email: emailInput.toLowerCase().trim() } });
    if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) throw new UnauthorizedException('Invalid email or password');
    return this.issue(user);
  }
  private async issue(user: any) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role, fullName: user.fullName });
    const { passwordHash, ...safeUser } = user;
    return { accessToken, user: safeUser };
  }
  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, include: { memberships: { include: { organization: true } } } });
    if (!user) throw new UnauthorizedException();
    const { passwordHash, ...safe } = user;
    return safe;
  }
}
