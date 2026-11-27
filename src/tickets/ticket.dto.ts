import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { PaginationDto } from '../common/pagination.dto';
import { TICKET_STATUSES } from './ticket.entity';

export class CreateTicketDto {
  @IsInt() @Min(1)
  scheduleId: number;

  @IsInt() @Min(1)
  seatId: number;
}

export class UpdateTicketDto {
  @IsIn(['Cancelled', 'Used'], { message: 'ticketStatus must be Cancelled or Used.' })
  ticketStatus: 'Cancelled' | 'Used';
}

export class QueryTicketDto extends PaginationDto {
  @IsOptional()
  @IsIn(TICKET_STATUSES, { message: 'ticketStatus must be Reserved, Paid, Used or Cancelled.' })
  ticketStatus?: string;
}
