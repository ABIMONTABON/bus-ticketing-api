import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Ticket } from '../tickets/ticket.entity';
import { decimalTransformer } from '../common/decimal.transformer';

export const PAYMENT_METHODS = ['GCash', 'Maya', 'Card', 'Cash'];

// One payment per ticket (1:1 in the Lab 4 ERD). The OneToOne join column is unique.
@Entity('payment')
export class Payment {
  @PrimaryGeneratedColumn({ name: 'PaymentID' })
  paymentId: number;

  @Column({ name: 'TicketID', type: 'int' })
  ticketId: number;

  @OneToOne(() => Ticket, (t) => t.payment, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'TicketID' })
  ticket: Ticket;

  @Column({ name: 'Amount', type: 'decimal', precision: 8, scale: 2, transformer: decimalTransformer })
  amount: number;

  @Column({ name: 'PaymentMethod', length: 20 })
  paymentMethod: string;

  @Column({ name: 'PaymentStatus', length: 15 })
  paymentStatus: string; // Pending | Paid | Failed | Refunded

  @Column({ name: 'PaymentDate', type: 'datetime', nullable: true })
  paymentDate: Date | null;

  @Column({ name: 'ReferenceNumber', type: 'varchar', length: 50, nullable: true, unique: true })
  referenceNumber: string | null;
}
