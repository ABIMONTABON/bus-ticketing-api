import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Schedule } from '../schedules/schedule.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('route')
export class Route {
  @PrimaryGeneratedColumn({ name: 'RouteID' })
  routeId: number;

  @Column({ name: 'Origin', length: 100 })
  origin: string;

  @Column({ name: 'Destination', length: 100 })
  destination: string;

  @Column({ name: 'DistanceKm', type: 'decimal', precision: 6, scale: 2, transformer: decimalTransformer })
  distanceKm: number;

  @Column({ name: 'BaseFare', type: 'decimal', precision: 8, scale: 2, transformer: decimalTransformer })
  baseFare: number;

  @OneToMany(() => Schedule, (s) => s.route)
  schedules: Schedule[];
}
