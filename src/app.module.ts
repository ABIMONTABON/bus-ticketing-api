import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './auth/roles.guard';
import { PassengersModule } from './passengers/passengers.module';
import { RoutesModule } from './routes/routes.module';
import { BusesModule } from './buses/buses.module';
import { SchedulesModule } from './schedules/schedules.module';
import { SeatsModule } from './seats/seats.module';
import { TicketsModule } from './tickets/tickets.module';
import { PaymentsModule } from './payments/payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
            useFactory: (c: ConfigService) => ({
        type: 'mysql' as const,
        host: c.get<string>('DB_HOST', 'localhost'),
        port: Number(c.get<string>('DB_PORT', '3306')),
        username: c.get<string>('DB_USER', 'root'),
        password: c.get<string>('DB_PASS', ''),
        database: c.get<string>('DB_NAME', 'bus_ticketing'),
        timezone: 'Z',
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
    AuthModule,
    PassengersModule,
    RoutesModule,
    BusesModule,
    SchedulesModule,
    SeatsModule,
    TicketsModule,
    PaymentsModule,
  ],
  // Deny by default: every route needs a valid JWT unless marked @Public().
  // RolesGuard then enforces @Roles(...) (RBAC). Order matters.
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard }, // 100 req/min per client; login is stricter
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
