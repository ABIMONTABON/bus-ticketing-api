import { Controller, Delete, Get, HttpCode, Param, ParseIntPipe } from '@nestjs/common';
import { AuthUser, CurrentUser, Roles } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { PassengersService } from './passengers.service';

@Controller('passengers')
export class PassengersController {
  constructor(private passengers: PassengersService) {}

  // 15 - owner or Admin (Operators are denied)
  @Roles(Role.PASSENGER, Role.ADMIN) @Get(':id')
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.passengers.findOne(user, id);
  }

  @Roles(Role.ADMIN) @HttpCode(204) @Delete(':id') // 16
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.passengers.remove(id);
  }
}
