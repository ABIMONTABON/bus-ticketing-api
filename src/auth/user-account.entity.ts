import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Passenger } from '../passengers/passenger.entity';

export enum Role {
  PASSENGER = 'Passenger',
  OPERATOR = 'Operator',
  ADMIN = 'Admin',
}

// Lab 6 User Account table.
@Entity('user_account')
export class UserAccount {
  @PrimaryGeneratedColumn({ name: 'UserID' })
  userId: number;

  @Column({ name: 'Email', length: 100, unique: true })
  email: string;

  // bcrypt hash only; never selected by default, never returned.
  @Column({ name: 'PasswordHash', length: 255, select: false })
  passwordHash: string;

  @Column({ name: 'Role', type: 'varchar', length: 15 })
  role: Role;

  @Column({ name: 'PassengerID', type: 'int', nullable: true })
  passengerId: number | null;

  @ManyToOne(() => Passenger, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'PassengerID' })
  passenger: Passenger;

  @Column({ name: 'IsActive', default: true })
  isActive: boolean;

  @Column({ name: 'FailedLoginCount', type: 'int', default: 0 })
  failedLoginCount: number;

  // Added to Lab 6 so a lockout expires (15 minutes) instead of lasting forever.
  @Column({ name: 'LockedUntil', type: 'datetime', nullable: true })
  lockedUntil: Date | null;

  // SHA-256 of the refresh token (the raw token is only ever sent to the client).
  @Index()
  @Column({ name: 'RefreshTokenHash', type: 'varchar', length: 64, nullable: true, select: false })
  refreshTokenHash: string | null;

  @Column({ name: 'RefreshTokenExpiresAt', type: 'datetime', nullable: true, select: false })
  refreshTokenExpiresAt: Date | null;

  @CreateDateColumn({ name: 'DateCreated', type: 'datetime' })
  dateCreated: Date;
}
