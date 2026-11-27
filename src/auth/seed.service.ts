import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Role, UserAccount } from './user-account.entity';

// Admin and Operator accounts cannot self-register (register only creates
// Passengers), so the first ones are created from .env on startup.
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private log = new Logger('Seed');

  constructor(
    @InjectRepository(UserAccount) private users: Repository<UserAccount>,
    private config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    await this.ensure(this.config.get('ADMIN_EMAIL'), this.config.get('ADMIN_PASSWORD'), Role.ADMIN);
    await this.ensure(this.config.get('OPERATOR_EMAIL'), this.config.get('OPERATOR_PASSWORD'), Role.OPERATOR);
  }

  private async ensure(email: string | undefined, password: string | undefined, role: Role) {
    if (!email || !password) return;
    const exists = await this.users.findOne({ where: { email: email.toLowerCase() } });
    if (exists) return;
    await this.users.save(
      this.users.create({
        email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(password, 10),
        role,
        passengerId: null,
      }),
    );
    this.log.log(`Created ${role} account ${email}`);
  }
}
