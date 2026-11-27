import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seat } from './seat.entity';

// Seats are exposed through /schedules/{id}/seats (Lab 5), so this module only
// registers the entity.
@Module({ imports: [TypeOrmModule.forFeature([Seat])], exports: [TypeOrmModule] })
export class SeatsModule {}
