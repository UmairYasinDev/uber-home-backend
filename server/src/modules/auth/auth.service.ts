import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { AuthResponseDto } from './dto/auth-response.dto';
import { User } from '../users/entities/user.entity';
import { UserStatus } from '../../common/constants/user-status.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      if (user.status !== UserStatus.ACTIVE) {
        return null;
      }
      // Strip password
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword as User;
    }
    return null;
  }

  async login(user: User): Promise<AuthResponseDto> {
    const payload = { 
      sub: user.id, 
      email: user.email, 
      roles: user.roles?.map(r => r.name),
      tenantId: user.tenantId 
    };
    
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('auth.jwtRefreshSecret'),
      expiresIn:
        (this.configService.get<string>('auth.jwtRefreshExpiration') ||
          '7d') as `${number}d`,
    });

    await this.saveRefreshToken(user.id, user.tenantId, refreshToken);

    return {
      accessToken,
      refreshToken,
      user,
    };
  }

  async logout(userId: string): Promise<void> {
    await this.refreshTokenRepository.update({ userId, isRevoked: false }, { isRevoked: true, revokedAt: new Date() });
  }

  async refreshTokens(user: User, refreshToken: string): Promise<AuthResponseDto> {
    const tokenRecord = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken, userId: user.id, isRevoked: false },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Check if token is expired
    if (tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    // SLIDING SESSION: Extend the expiration (7 more days from now)
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + 7);
    tokenRecord.expiresAt = newExpiresAt;
    await this.refreshTokenRepository.save(tokenRecord);

    const payload = { 
      sub: user.id, 
      email: user.email, 
      roles: user.roles?.map(r => r.name),
      tenantId: user.tenantId 
    };
    
    const accessToken = this.jwtService.sign(payload);

    // Return the SAME refresh token (no rotation, just extended)
    return {
      accessToken,
      refreshToken, // Same token, extended expiration
      user,
    };
  }

  private async saveRefreshToken(userId: string, tenantId: string, token: string): Promise<void> {
    const expiresAt = new Date();
    // Default 7 days
    expiresAt.setDate(expiresAt.getDate() + 7); 

    const refreshToken = this.refreshTokenRepository.create({
      userId,
      tenantId,
      token,
      expiresAt,
      isRevoked: false,
    });
    
    await this.refreshTokenRepository.save(refreshToken);
  }
}
