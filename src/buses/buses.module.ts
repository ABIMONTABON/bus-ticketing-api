import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seat } from '../seats/seat.entity';
import { Bus } from './bus.entity';
import { BusesController } from './buses.controller';
import { BusesService } from './buses.service';

@Module({
  imports: [TypeOrmModule.forFeature([Bus, Seat])],
  controllers: [BusesController],
  providers: [BusesService],
})
export class BusesModule {}
