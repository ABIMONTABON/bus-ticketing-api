import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Passenger } from '../passengers/passenger.entity';
import { Schedule } from '../schedules/schedule.entity';
import { Seat } from '../seats/seat.entity';
import { Payment } from '../payments/payment.entity';
import { decimalTransformer } from '../common/decimal.transformer';

export const TICKET_STATUSES = ['Reserved', 'Paid', 'Used', 'Cancelled'];

// UNIQUE(ScheduleID, SeatID): the database itself prevents double booking (Lab 4, Q5).
@Entity('ticket')
@Unique('UQ_ticket_schedule_seat', ['scheduleId', 'seatId'])
export class Ticket {
  @PrimaryGeneratedColumn({ name: 'TicketID' })
  ticketId: number;

  @Column({ name: 'PassengerID', type: 'int' })
  passengerId: number;

  @ManyToOne(() => Passenger, (p) => p.tickets, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'PassengerID' })
  passenger: Passenger;

  @Column({ name: 'ScheduleID', type: 'int' })
  scheduleId: number;

  @ManyToOne(() => Schedule, (s) => s.tickets, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'ScheduleID' })
  schedule: Schedule;

  @Column({ name: 'SeatID', type: 'int' })
  seatId: number;

  @ManyToOne(() => Seat, (s) => s.tickets, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'SeatID' })
  seat: Seat;

  @Column({ name: 'QRCode', length: 100, unique: true })
  qrCode: string;

  @CreateDateColumn({ name: 'BookingDate', type: 'datetime' })
  bookingDate: Date;

  @Column({ name: 'TicketStatus', length: 15, default: 'Reserved' })
  ticketStatus: string;

  @Column({ name: 'FareAmount', type: 'decimal', precision: 8, scale: 2, transformer: decimalTransformer })
  fareAmount: number;

  @OneToOne(() => Payment, (p) => p.ticket)
  payment: Payment;
}
