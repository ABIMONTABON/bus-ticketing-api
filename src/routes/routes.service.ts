import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { isForeignKeyError } from '../common/db-errors'; // adjust to your real path
import { CreateRouteDto, QueryRouteDto, UpdateRouteDto } from './route.dto';
import { Route } from './route.entity';

@Injectable()
export class RoutesService {
  constructor(@InjectRepository(Route) private repo: Repository<Route>) {}

  async findAll(q: QueryRouteDto) {
    const where: FindOptionsWhere<Route> = {};
    if (q.origin) where.origin = Like(`%${q.origin}%`);
    if (q.destination) where.destination = Like(`%${q.destination}%`);
    const [data, total] = await this.repo.findAndCount({
      where,
      order: { routeId: 'ASC' },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    });
    return { data, page: q.page, limit: q.limit, total };
  }

  async findOne(id: number) {
    const route = await this.repo.findOneBy({ routeId: id });
    if (!route) {
      throw new NotFoundException({ message: 'Route not found.', errors: [`No route exists with ID ${id}.`] });
    }
    return route;
  }

  create(dto: CreateRouteDto) {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateRouteDto) {
    const route = await this.findOne(id);
    Object.assign(route, dto);
    return this.repo.save(route);
  }

  async remove(id: number): Promise<void> {
    const route = await this.findOne(id); // 404 stays outside the try block
    try {
      await this.repo.remove(route);
    } catch (err) {
      if (isForeignKeyError(err)) {
        throw new ConflictException({
          message: 'Route cannot be deleted.',
          errors: [`Route ${id} is still referenced by other records.`],
        });
      }
      throw err;
    }
  }
}