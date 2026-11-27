import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { Public, Roles } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { CreateRouteDto, QueryRouteDto, UpdateRouteDto } from './route.dto';
import { RoutesService } from './routes.service';

@Controller('routes')
export class RoutesController {
  constructor(private routes: RoutesService) {}

  @Public() @Get() // 1
  findAll(@Query() q: QueryRouteDto) {
    return this.routes.findAll(q);
  }

  @Public() @Get(':id') // 2
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.routes.findOne(id);
  }

  @Roles(Role.ADMIN) @Post() // 3
  create(@Body() dto: CreateRouteDto) {
    return this.routes.create(dto);
  }

  @Roles(Role.ADMIN) @Patch(':id') // 4
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRouteDto) {
    return this.routes.update(id, dto);
  }

  @Roles(Role.ADMIN) @Delete(':id') @HttpCode(204) // 5
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.routes.remove(id);
  }
}