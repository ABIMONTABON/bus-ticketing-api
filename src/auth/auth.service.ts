import { ConflictException, HttpException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { isDuplicateError } from '../common/db-errors';
import { Passenger } from '../passengers/passenger.entity';
import { LoginDto, RefreshDto, RegisterDto } from './auth.dto';
import { Role, UserAccount } from './user-account.entity';

const ACCESS_TTL_SECONDS = 900; // 15 minutes (Lab 6)
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 15 * 60 * 1000;

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserAccount) private users: Repository<UserAccount>,
    @InjectRepository(Passenger) private passengers: Repository<Passenger>,
    private jwt: JwtService,
    private dataSource: DataSource,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const taken = await this.passengers.findOne({
      where: [{ email }, { phoneNumber: dto.phoneNumber }],
    });
    const accountTaken = await this.users.findOne({ where: { email } });
    if (taken || accountTaken) {
      throw new ConflictException({
        message: 'Account already exists.',
        errors: ['The email or phone number is already registered.'],
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    try {
      return await this.dataSource.transaction(async (em) => {
        const passenger = await em.save(
          em.create(Passenger, {
            firstName: dto.firstName,
            lastName: dto.lastName,
            email,
            phoneNumber: dto.phoneNumber,
            dateRegistered: new Date().toISOString().slice(0, 10),
          }),
        );
        const account = await em.save(
          em.create(UserAccount, {
            email,
            passwordHash,
            role: Role.PASSENGER,
            passengerId: passenger.passengerId,
          }),
        );
        return {
          userId: account.userId,
          passengerId: passenger.passengerId,
          firstName: passenger.firstName,
          lastName: passenger.lastName,
          email,
          role: account.role,
        };
      });
    } catch (err) {
      if (isDuplicateError(err)) {
        throw new ConflictException({
          message: 'Account already exists.',
          errors: ['The email or phone number is already registered.'],
        });
      }
      throw err;
    }
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase();
    // passwordHash is select:false, so it must be requested explicitly.
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email })
      .getOne();

    const invalid = () =>
      new UnauthorizedException({
        message: 'Invalid email or password.',
        errors: ['Credentials do not match.'],
      });

    if (!user || !user.isActive) throw invalid();

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new HttpException(
        { message: 'Account temporarily locked.', errors: ['Too many failed attempts. Try again in a few minutes.'] },
        429,
      );
    }

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      const failed = user.failedLoginCount + 1;
      const lock = failed >= MAX_FAILED_LOGINS;
      await this.users.update(user.userId, {
        failedLoginCount: lock ? 0 : failed,
        lockedUntil: lock ? new Date(Date.now() + LOCK_MS) : null,
      });
      throw invalid();
    }

    const refreshToken = randomBytes(48).toString('hex');
    await this.users.update(user.userId, {
      failedLoginCount: 0,
      lockedUntil: null,
      refreshTokenHash: sha256(refreshToken),
      refreshTokenExpiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    });

    return {
      accessToken: this.signAccessToken(user),
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TTL_SECONDS,
    };
  }

  async refresh(dto: RefreshDto) {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect(['u.refreshTokenHash', 'u.refreshTokenExpiresAt'])
      .where('u.refreshTokenHash = :hash', { hash: sha256(dto.refreshToken) })
      .getOne();

    if (!user || !user.isActive || !user.refreshTokenExpiresAt || user.refreshTokenExpiresAt < new Date()) {
      throw new UnauthorizedException({
        message: 'Authentication required.',
        errors: ['Refresh token is invalid or expired.'],
      });
    }
    return { accessToken: this.signAccessToken(user), tokenType: 'Bearer', expiresIn: ACCESS_TTL_SECONDS };
  }

  async logout(userId: number) {
    await this.users.update(userId, { refreshTokenHash: null, refreshTokenExpiresAt: null });
  }

  async me(userId: number) {
    const user = await this.users.findOne({ where: { userId }, relations: ['passenger'] });
    return {
      userId: user.userId,
      email: user.email,
      role: user.role,
      passengerId: user.passengerId,
      firstName: user.passenger?.firstName ?? null,
      lastName: user.passenger?.lastName ?? null,
    };
  }

  // JWT payload (Lab 6): sub, role, iss, iat, exp. No password, hash or payment data.
  private signAccessToken(user: UserAccount) {
    return this.jwt.sign(
      { sub: String(user.userId), role: user.role },
      { expiresIn: ACCESS_TTL_SECONDS, issuer: 'bus-ticketing-api' },
    );
  }
}
