import { IsDateString, IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
import { PaginationDto } from '../common/pagination.dto';

export class CreateScheduleDto {
  @IsInt() @Min(1)
  routeId: number;

  @IsInt() @Min(1)
  busId: number;

  @IsDateString()
  departureDateTime: string;

  @IsDateString()
  arrivalDateTime: string;
}

export class SearchScheduleDto extends PaginationDto {
  @IsOptional() @IsString()
  origin?: string;

  @IsOptional() @IsString()
  destination?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD.' })
  date?: string;
}
