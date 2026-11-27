import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { AuthUser } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { isDuplicateError } from '../common/db-errors';
import { Payment } from '../payments/payment.entity';
import { Route } from '../routes/route.entity';
import { Schedule } from '../schedules/schedule.entity';
import { Seat } from '../seats/seat.entity';
import { CreateTicketDto, QueryTicketDto, UpdateTicketDto } from './ticket.dto';
import { Ticket } from './ticket.entity';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket) private repo: Repository<Ticket>,
    @InjectRepository(Schedule) private schedules: Repository<Schedule>,
    @InjectRepository(Seat) private seats: Repository<Seat>,
    @InjectRepository(Route) private routes: Repository<Route>,
    private dataSource: DataSource,
  ) {}

  // passengerId comes from the verified token, never from the request body.
  async create(user: AuthUser, dto: CreateTicketDto) {
    if (!user.passengerId) {
      throw new ForbiddenException({ message: 'Access denied.', errors: ['Only passenger accounts can book tickets.'] });
    }
    const schedule = await this.schedules.findOneBy({ scheduleId: dto.scheduleId });
    if (!schedule) {
      throw new NotFoundException({ message: 'Schedule not found.', errors: [`No schedule exists with ID ${dto.scheduleId}.`] });
    }
    if (schedule.scheduleStatus !== 'Scheduled') {
      throw new BadRequestException({ message: 'Trip is not open for booking.', errors: [`Schedule ${schedule.scheduleId} is ${schedule.scheduleStatus}.`] });
    }
    const seat = await this.seats.findOneBy({ seatId: dto.seatId });
    if (!seat) {
      throw new NotFoundException({ message: 'Seat not found.', errors: [`No seat exists with ID ${dto.seatId}.`] });
    }
    if (seat.busId !== schedule.busId) {
      throw new BadRequestException({ message: 'Invalid seat.', errors: [`Seat ${seat.seatId} does not belong to the bus on schedule ${schedule.scheduleId}.`] });
    }

    const taken = await this.repo.count({ where: { scheduleId: dto.scheduleId, seatId: dto.seatId } });
    if (taken > 0) throw this.seatTaken(dto);

    const route = await this.routes.findOneBy({ routeId: schedule.routeId });
    try {
      const ticket = await this.repo.save(
        this.repo.create({
          passengerId: user.passengerId,
          scheduleId: dto.scheduleId,
          seatId: dto.seatId,
          qrCode: `TKT-${dto.scheduleId}-${dto.seatId}-${randomBytes(3).toString('hex').toUpperCase()}`,
          ticketStatus: 'Reserved',
          fareAmount: route.baseFare,
        }),
      );
      return this.repo.findOneBy({ ticketId: ticket.ticketId });
    } catch (err) {
      // Two people booking at the same instant: the UNIQUE(ScheduleID, SeatID)
      // constraint lets exactly one insert win.
      if (isDuplicateError(err)) throw this.seatTaken(dto);
      throw err;
    }
  }

  async findAll(user: AuthUser, q: QueryTicketDto) {
    const where: FindOptionsWhere<Ticket> = {};
    if (user.role === Role.PASSENGER) where.passengerId = user.passengerId; // own only
    if (q.ticketStatus) where.ticketStatus = q.ticketStatus;
    const [data, total] = await this.repo.findAndCount({
      where,
      order: { bookingDate: 'DESC', ticketId: 'DESC' },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    });
    return { data, page: q.page, limit: q.limit, total };
  }

  async update(user: AuthUser, id: number, dto: UpdateTicketDto) {
    const ticket = await this.repo.findOneBy({ ticketId: id });
    if (!ticket) {
      throw new NotFoundException({ message: 'Ticket not found.', errors: [`No ticket exists with ID ${id}.`] });
    }

    if (user.role === Role.PASSENGER) {
      if (dto.ticketStatus !== 'Cancelled') {
        throw new ForbiddenException({ message: 'Access denied.', errors: ['Passengers can only cancel tickets.'] });
      }
      if (ticket.passengerId !== user.passengerId) {
        throw new ForbiddenException({ message: 'Access denied.', errors: ['You can only cancel your own ticket.'] });
      }
      if (!['Reserved', 'Paid'].includes(ticket.ticketStatus)) {
        throw new BadRequestException({ message: 'Ticket cannot be cancelled.', errors: [`A ${ticket.ticketStatus} ticket cannot be cancelled.`] });
      }
    } else if (user.role === Role.OPERATOR) {
      if (dto.ticketStatus !== 'Used') {
        throw new ForbiddenException({ message: 'Access denied.', errors: ['Operators can only mark tickets as Used.'] });
      }
      if (ticket.ticketStatus !== 'Paid') {
        throw new BadRequestException({ message: 'Ticket cannot be validated.', errors: ['Only a Paid ticket can be marked as Used.'] });
      }
    }

    await this.dataSource.transaction(async (em) => {
      await em.update(Ticket, id, { ticketStatus: dto.ticketStatus });
      // Cancelling a paid ticket refunds its payment record.
      if (dto.ticketStatus === 'Cancelled' && ticket.ticketStatus === 'Paid') {
        await em.update(Payment, { ticketId: id }, { paymentStatus: 'Refunded' });
      }
    });
    return { ticketId: id, ticketStatus: dto.ticketStatus };
  }

  private seatTaken(dto: CreateTicketDto) {
    return new ConflictException({
      message: 'Seat already booked.',
      errors: [`Seat ${dto.seatId} on schedule ${dto.scheduleId} is already taken.`],
    });
  }
}
