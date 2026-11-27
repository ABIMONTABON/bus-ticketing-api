import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { Public, Roles } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { CreateScheduleDto, SearchScheduleDto } from './schedule.dto';
import { SchedulesService } from './schedules.service';

@Controller('schedules')
export class SchedulesController {
  constructor(private schedules: SchedulesService) {}

  @Public() @Get() // 5
  search(@Query() q: SearchScheduleDto) {
    return this.schedules.search(q);
  }

  @Roles(Role.ADMIN) @Post() // 6
  create(@Body() dto: CreateScheduleDto) {
    return this.schedules.create(dto);
  }

  @Get(':id/seats') // 7 - any authenticated user
  seats(@Param('id', ParseIntPipe) id: number) {
    return this.schedules.seatsFor(id);
  }
}
