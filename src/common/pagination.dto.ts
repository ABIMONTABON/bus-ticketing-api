import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page must be a positive number.' })
  @Min(1, { message: 'page must be a positive number.' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be a positive number.' })
  @Min(1, { message: 'limit must be a positive number.' })
  @Max(100, { message: 'limit must not be greater than 100.' })
  limit?: number = 10;
}
