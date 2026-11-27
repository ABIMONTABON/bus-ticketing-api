import { IsIn, IsInt, IsNumber, IsPositive, Min } from 'class-validator';
import { PAYMENT_METHODS } from './payment.entity';

export class CreatePaymentDto {
  @IsInt() @Min(1)
  ticketId: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'amount must be greater than 0.' })
  amount: number;

  @IsIn(PAYMENT_METHODS, { message: 'paymentMethod must be GCash, Maya, Card or Cash.' })
  paymentMethod: string;
}
