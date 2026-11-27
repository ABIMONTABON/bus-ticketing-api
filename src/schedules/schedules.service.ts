import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bus } from '../buses/bus.entity';
import { Route } from '../routes/route.entity';
import { Seat } from '../seats/seat.entity';
import { Ticket } from '../tickets/ticket.entity';
import { CreateScheduleDto, SearchScheduleDto } from './schedule.dto';
import { Schedule } from './schedule.entity';

@Injectable()
export class SchedulesService {
  constructor(
    @InjectRepository(Schedule) private repo: Repository<Schedule>,
    @InjectRepository(Route) private routes: Repository<Route>,
    @InjectRepository(Bus) private buses: Repository<Bus>,
    @InjectRepository(Seat) private seats: Repository<Seat>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
  ) {}

  async search(q: SearchScheduleDto) {
    const qb = this.repo.createQueryBuilder('s').innerJoin('s.route', 'r');
    if (q.origin) qb.andWhere('r.origin LIKE :origin', { origin: `%${q.origin}%` });
    if (q.destination) qb.andWhere('r.destination LIKE :destination', { destination: `%${q.destination}%` });
    if (q.date) qb.andWhere('DATE(s.departureDateTime) = :date', { date: q.date });
    const [data, total] = await qb
      .orderBy('s.departureDateTime', 'ASC')
      .skip((q.page - 1) * q.limit)
      .take(q.limit)
      .getManyAndCount();
    return { data, page: q.page, limit: q.limit, total };
  }

  async create(dto: CreateScheduleDto) {
    if (!(await this.routes.findOneBy({ routeId: dto.routeId }))) {
      throw new NotFoundException({ message: 'Route not found.', errors: [`No route exists with ID ${dto.routeId}.`] });
    }
    if (!(await this.buses.findOneBy({ busId: dto.busId }))) {
      throw new NotFoundException({ message: 'Bus not found.', errors: [`No bus exists with ID ${dto.busId}.`] });
    }

    const dep = new Date(dto.departureDateTime);
    const arr = new Date(dto.arrivalDateTime);
    if (arr <= dep) {
      throw new BadRequestException({
        message: 'Validation failed.',
        errors: ['arrivalDateTime must be after departureDateTime.'],
      });
    }

    // A bus cannot be on two overlapping trips.
    const clash = await this.repo
      .createQueryBuilder('s')
      .where('s.busId = :busId', { busId: dto.busId })
      .andWhere("s.scheduleStatus <> 'Cancelled'")
      .andWhere('s.departureDateTime < :arr', { arr })
      .andWhere('s.arrivalDateTime > :dep', { dep })
      .getCount();
    if (clash > 0) {
      throw new ConflictException({
        message: 'Bus is already assigned.',
        errors: [`Bus ${dto.busId} already has a trip at this time.`],
      });
    }

    return this.repo.save(
      this.repo.create({
        routeId: dto.routeId,
        busId: dto.busId,
        departureDateTime: dep,
        arrivalDateTime: arr,
        scheduleStatus: 'Scheduled',
      }),
    );
  }

  async seatsFor(scheduleId: number) {
    const schedule = await this.repo.findOneBy({ scheduleId });
    if (!schedule) {
      throw new NotFoundException({
        message: 'Schedule not found.',
        errors: [`No schedule exists with ID ${scheduleId}.`],
      });
    }
    const seats = await this.seats.find({ where: { busId: schedule.busId }, order: { seatId: 'ASC' } });
    // A seat is taken once any ticket exists for it on this trip
    // (UNIQUE(ScheduleID, SeatID) in the Lab 4 design).
    const taken = new Set(
      (await this.tickets.find({ where: { scheduleId }, select: ['seatId'] })).map((t) => t.seatId),
    );
    return {
      scheduleId,
      data: seats.map((s) => ({
        seatId: s.seatId,
        seatNumber: s.seatNumber,
        seatClass: s.seatClass,
        isAvailable: !taken.has(s.seatId),
      })),
    };
  }
}
