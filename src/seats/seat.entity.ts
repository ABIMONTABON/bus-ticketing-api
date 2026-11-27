import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Bus } from '../buses/bus.entity';
import { Ticket } from '../tickets/ticket.entity';

@Entity('seat')
@Unique('UQ_seat_per_bus', ['busId', 'seatNumber'])
export class Seat {
  @PrimaryGeneratedColumn({ name: 'SeatID' })
  seatId: number;

  @Column({ name: 'BusID', type: 'int' })
  busId: number;

  @ManyToOne(() => Bus, (b) => b.seats, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'BusID' })
  bus: Bus;

  @Column({ name: 'SeatNumber', length: 5 })
  seatNumber: string;

  @Column({ name: 'SeatClass', length: 15 })
  seatClass: string; // Regular | Premium

  @OneToMany(() => Ticket, (t) => t.seat)
  tickets: Ticket[];
}
