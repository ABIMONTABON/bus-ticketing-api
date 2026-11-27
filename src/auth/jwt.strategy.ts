import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { AuthUser } from './decorators';
import { UserAccount } from './user-account.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectRepository(UserAccount) private users: Repository<UserAccount>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
      issuer: 'bus-ticketing-api',
    });
  }

  // Runs only after the signature and expiry are verified. The role is read
  // from the database, not trusted from the token, so a disabled account or a
  // changed role takes effect immediately.
  async validate(payload: { sub: string }): Promise<AuthUser> {
    const user = await this.users.findOne({ where: { userId: Number(payload.sub) } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException({
        message: 'Authentication required.',
        errors: ['Account not found or disabled.'],
      });
    }
    return { userId: user.userId, role: user.role, passengerId: user.passengerId };
  }
}
