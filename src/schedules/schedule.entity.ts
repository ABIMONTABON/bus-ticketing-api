import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Route } from '../routes/route.entity';
import { Bus } from '../buses/bus.entity';
import { Ticket } from '../tickets/ticket.entity';

export const SCHEDULE_STATUSES = ['Scheduled', 'Departed', 'Arrived', 'Cancelled'];

@Entity('schedule')
export class Schedule {
  @PrimaryGeneratedColumn({ name: 'ScheduleID' })
  scheduleId: number;

  @Column({ name: 'RouteID', type: 'int' })
  routeId: number;

  @ManyToOne(() => Route, (r) => r.schedules, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'RouteID' })
  route: Route;

  @Column({ name: 'BusID', type: 'int' })
  busId: number;

  @ManyToOne(() => Bus, (b) => b.schedules, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'BusID' })
  bus: Bus;

  @Column({ name: 'DepartureDateTime', type: 'datetime' })
  departureDateTime: Date;

  @Column({ name: 'ArrivalDateTime', type: 'datetime' })
  arrivalDateTime: Date;

  @Column({ name: 'ScheduleStatus', length: 15, default: 'Scheduled' })
  scheduleStatus: string;

  @OneToMany(() => Ticket, (t) => t.schedule)
  tickets: Ticket[];
}
