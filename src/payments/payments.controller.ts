import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AuthUser, CurrentUser, Roles } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { CreatePaymentDto } from './payment.dto';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @Roles(Role.PASSENGER) @Post() // 13
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePaymentDto) {
    return this.payments.create(user, dto);
  }

  @Roles(Role.PASSENGER, Role.ADMIN) @Get(':id') // 14 - owner or Admin
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.payments.findOne(user, id);
  }
}
