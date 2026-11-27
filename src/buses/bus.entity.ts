import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Schedule } from '../schedules/schedule.entity';
import { Seat } from '../seats/seat.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('bus')
export class Bus {
  @PrimaryGeneratedColumn({ name: 'BusID' })
  busId: number;

  @Column({ name: 'PlateNumber', length: 10, unique: true })
  plateNumber: string;

  @Column({ name: 'BusType', length: 20 })
  busType: string; // Aircon | Ordinary | Deluxe

  @Column({ name: 'SeatCapacity', type: 'int' })
  seatCapacity: number;

  @Column({ name: 'OperatorName', length: 100 })
  operatorName: string;

  @Column({ name: 'CurrentLatitude', type: 'decimal', precision: 9, scale: 6, nullable: true, transformer: decimalTransformer })
  currentLatitude: number | null;

  @Column({ name: 'CurrentLongitude', type: 'decimal', precision: 9, scale: 6, nullable: true, transformer: decimalTransformer })
  currentLongitude: number | null;

  @Column({ name: 'LastLocationUpdate', type: 'datetime', nullable: true })
  lastLocationUpdate: Date | null;

  @OneToMany(() => Seat, (s) => s.bus)
  seats: Seat[];

  @OneToMany(() => Schedule, (s) => s.bus)
  schedules: Schedule[];
}
