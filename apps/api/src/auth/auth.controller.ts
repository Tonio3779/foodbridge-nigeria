import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import { CurrentUser, JwtAuthGuard, AuthUser } from '../common/auth';
class RegisterDto { @IsString() fullName: string; @IsEmail() email: string; @IsString() @MinLength(8) password: string; @IsOptional() @IsString() phone?: string; @IsOptional() @IsEnum(Role) role?: Role; }
class LoginDto { @IsEmail() email: string; @IsString() password: string; }
@Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}
  @Post('register') register(@Body() dto: RegisterDto) { return this.service.register(dto); }
  @Post('login') login(@Body() dto: LoginDto) { return this.service.login(dto.email, dto.password); }
  @UseGuards(JwtAuthGuard) @Get('me') me(@CurrentUser() user: AuthUser) { return this.service.me(user.sub); }
}
