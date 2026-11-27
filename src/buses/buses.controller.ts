import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Roles } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { CreateBusDto, UpdateLocationDto } from './bus.dto';
import { BusesService } from './buses.service';

@Controller('buses')
export class BusesController {
  constructor(private buses: BusesService) {}

  // Extra (not in Lab 5): admin setup endpoints so buses and seats can be created.
  @Roles(Role.ADMIN) @Get()
  findAll() {
    return this.buses.findAll();
  }

  @Roles(Role.ADMIN) @Post()
  create(@Body() dto: CreateBusDto) {
    return this.buses.create(dto);
  }

  @Get(':id') // 8 - any authenticated user
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.buses.findOne(id);
  }

  @Roles(Role.OPERATOR, Role.ADMIN) @Patch(':id') // 9
  updateLocation(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLocationDto) {
    return this.buses.updateLocation(id, dto);
  }
}
