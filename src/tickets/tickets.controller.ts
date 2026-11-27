import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AuthUser, CurrentUser, Roles } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { CreateTicketDto, QueryTicketDto, UpdateTicketDto } from './ticket.dto';
import { TicketsService } from './tickets.service';

@Controller('tickets')
export class TicketsController {
  constructor(private tickets: TicketsService) {}

  @Roles(Role.PASSENGER) @Post() // 10
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTicketDto) {
    return this.tickets.create(user, dto);
  }

  // 11 - passengers see their own tickets, admins see all, operators are denied
  @Roles(Role.PASSENGER, Role.ADMIN) @Get()
  findAll(@CurrentUser() user: AuthUser, @Query() q: QueryTicketDto) {
    return this.tickets.findAll(user, q);
  }

  // 12 - passenger cancels own ticket, operator marks Used
  @Roles(Role.PASSENGER, Role.OPERATOR) @Patch(':id')
  update(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTicketDto) {
    return this.tickets.update(user, id, dto);
  }
}
