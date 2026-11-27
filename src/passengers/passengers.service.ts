import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../auth/decorators';
import { Role } from '../auth/user-account.entity';
import { Passenger } from './passenger.entity';

@Injectable()
export class PassengersService {
  constructor(@InjectRepository(Passenger) private repo: Repository<Passenger>) {}

  async findOne(user: AuthUser, id: number) {
    // Ownership check first, so a passenger cannot probe other IDs (IDOR).
    if (user.role !== Role.ADMIN && user.passengerId !== id) {
      throw new ForbiddenException({ message: 'Access denied.', errors: ['You can only view your own profile.'] });
    }
    const passenger = await this.repo.findOneBy({ passengerId: id });
    if (!passenger) {
      throw new NotFoundException({ message: 'Passenger not found.', errors: [`No passenger exists with ID ${id}.`] });
    }
    return passenger;
  }

  // Cascades to the passenger's user account and tickets (FK ON DELETE CASCADE).
  async remove(id: number) {
    const passenger = await this.repo.findOneBy({ passengerId: id });
    if (!passenger) {
      throw new NotFoundException({ message: 'Passenger not found.', errors: [`No passenger exists with ID ${id}.`] });
    }
    await this.repo.remove(passenger);
  }
}
