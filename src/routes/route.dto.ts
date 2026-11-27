import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Max, MaxLength, Min } from 'class-validator';
import { PaginationDto } from '../common/pagination.dto';

export class CreateRouteDto {
  @IsString() @IsNotEmpty() @MaxLength(100)
  origin: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  destination: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'distanceKm must be greater than 0.' })
  @Max(9999.99)
  distanceKm: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0, { message: 'baseFare must not be less than 0.' })
  @Max(999999.99)
  baseFare: number;
}

export class UpdateRouteDto extends PartialType(CreateRouteDto) {}

export class QueryRouteDto extends PaginationDto {
  @IsOptional() @IsString()
  origin?: string;

  @IsOptional() @IsString()
  destination?: string;
}
