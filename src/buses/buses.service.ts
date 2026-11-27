import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { isDuplicateError } from '../common/db-errors';
import { Seat } from '../seats/seat.entity';
import { CreateBusDto, UpdateLocationDto } from './bus.dto';
import { Bus } from './bus.entity';

@Injectable()
export class BusesService {
  constructor(
    @InjectRepository(Bus) private repo: Repository<Bus>,
    private dataSource: DataSource,
  ) {}

  findAll() {
    return this.repo.find({ order: { busId: 'ASC' } });
  }

  async findOne(id: number) {
    const bus = await this.repo.findOneBy({ busId: id });
    if (!bus) {
      throw new NotFoundException({ message: 'Bus not found.', errors: [`No bus exists with ID ${id}.`] });
    }
    return bus;
  }

  // Creates the bus and its seats together (4 per row: A1-A4, B1-B4, ...).
  // The first row is Premium, the rest Regular.
  async create(dto: CreateBusDto) {
    try {
      return await this.dataSource.transaction(async (em) => {
        const bus = await em.save(em.create(Bus, dto));
        const seats = Array.from({ length: dto.seatCapacity }, (_, i) =>
          em.create(Seat, {
            busId: bus.busId,
            seatNumber: `${String.fromCharCode(65 + Math.floor(i / 4))}${(i % 4) + 1}`,
            seatClass: i < 4 ? 'Premium' : 'Regular',
          }),
        );
        await em.save(seats);
        return bus;
      });
    } catch (err) {
      if (isDuplicateError(err)) {
        throw new ConflictException({
          message: 'Bus already exists.',
          errors: [`Plate number ${dto.plateNumber} is already registered.`],
        });
      }
      throw err;
    }
  }

  async updateLocation(id: number, dto: UpdateLocationDto) {
    const bus = await this.findOne(id);
    bus.currentLatitude = dto.currentLatitude;
    bus.currentLongitude = dto.currentLongitude;
    bus.lastLocationUpdate = new Date();
    await this.repo.save(bus);
    return {
      busId: bus.busId,
      currentLatitude: bus.currentLatitude,
      currentLongitude: bus.currentLongitude,
      lastLocationUpdate: bus.lastLocationUpdate,
    };
  }
}
