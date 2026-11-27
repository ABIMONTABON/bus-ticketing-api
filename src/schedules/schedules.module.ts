import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bus } from '../buses/bus.entity';
import { Route } from '../routes/route.entity';
import { Seat } from '../seats/seat.entity';
import { Ticket } from '../tickets/ticket.entity';
import { Schedule } from './schedule.entity';
import { SchedulesController } from './schedules.controller';
import { SchedulesService } from './schedules.service';

@Module({
  imports: [TypeOrmModule.forFeature([Schedule, Route, Bus, Seat, Ticket])],
  controllers: [SchedulesController],
  providers: [SchedulesService],
})
export class SchedulesModule {}
