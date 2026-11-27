import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomInt } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { isDuplicateError } from '../common/db-errors';
import { Ticket } from '../tickets/ticket.entity';
import { CreatePaymentDto } from './payment.dto';
import { Payment } from './payment.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private repo: Repository<Payment>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    private dataSource: DataSource,
  ) {}

  // NOTE: the payment gateway (GCash/Maya/Card) is simulated in this prototype:
  // a valid request is recorded as Paid and given a generated reference number.
  async create(user: AuthUser, dto: CreatePaymentDto) {
    const ticket = await this.tickets.findOneBy({ ticketId: dto.ticketId });
    if (!ticket) {
      throw new NotFoundException({ message: 'Ticket not found.', errors: [`No ticket exists with ID ${dto.ticketId}.`] });
    }
    if (ticket.passengerId !== user.passengerId) {
      throw new ForbiddenException({ message: 'Access denied.', errors: ['You can only pay for your own ticket.'] });
    }
    if (ticket.ticketStatus === 'Paid' || (await this.repo.count({ where: { ticketId: ticket.ticketId } })) > 0) {
      throw this.alreadyPaid(ticket.ticketId);
    }
    if (ticket.ticketStatus !== 'Reserved') {
      throw new BadRequestException({ message: 'Ticket cannot be paid.', errors: [`A ${ticket.ticketStatus} ticket cannot be paid.`] });
    }
    // The amount is checked against the server-side fare, never trusted from the client.
    if (Number(dto.amount) !== Number(ticket.fareAmount)) {
      throw new BadRequestException({ message: 'Incorrect amount.', errors: [`The fare for ticket ${ticket.ticketId} is ${ticket.fareAmount}.`] });
    }

    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    try {
      return await this.dataSource.transaction(async (em) => {
        const payment = await em.save(
          em.create(Payment, {
            ticketId: ticket.ticketId,
            amount: dto.amount,
            paymentMethod: dto.paymentMethod,
            paymentStatus: 'Paid',
            paymentDate: now,
            referenceNumber: `${dto.paymentMethod.slice(0, 2).toUpperCase()}-${ymd}-${randomInt(10000, 99999)}`,
          }),
        );
        await em.update(Ticket, ticket.ticketId, { ticketStatus: 'Paid' });
        return payment;
      });
    } catch (err) {
      if (isDuplicateError(err)) throw this.alreadyPaid(ticket.ticketId);
      throw err;
    }
  }

  async findOne(user: AuthUser, id: number) {
    const payment = await this.repo.findOneBy({ paymentId: id });
    if (!payment) {
      throw new NotFoundException({ message: 'Payment not found.', errors: [`No payment exists with ID ${id}.`] });
    }
    if (user.role !== Role.ADMIN) {
      const ticket = await this.tickets.findOneBy({ ticketId: payment.ticketId });
      if (ticket.passengerId !== user.passengerId) {
        throw new ForbiddenException({ message: 'Access denied.', errors: ['You can only view your own payment.'] });
      }
    }
    return payment;
  }

  private alreadyPaid(ticketId: number) {
    return new ConflictException({
      message: 'Ticket already paid.',
      errors: [`Ticket ${ticketId} already has a completed payment.`],
    });
  }
}
