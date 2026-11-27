import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Ticket } from '../tickets/ticket.entity';

// Lab 4 Passenger table. Credentials live in UserAccount (Lab 6), so no
// password hash is duplicated here.
@Entity('passenger')
export class Passenger {
  @PrimaryGeneratedColumn({ name: 'PassengerID' })
  passengerId: number;

  @Column({ name: 'FirstName', length: 50 })
  firstName: string;

  @Column({ name: 'LastName', length: 50 })
  lastName: string;

  @Column({ name: 'Email', length: 100, unique: true })
  email: string;

  @Column({ name: 'PhoneNumber', length: 15, unique: true })
  phoneNumber: string;

  @Column({ name: 'DateRegistered', type: 'date' })
  dateRegistered: string;

  @OneToMany(() => Ticket, (t) => t.passenger)
  tickets: Ticket[];
}
