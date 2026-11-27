import { IsIn, IsInt, IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateBusDto {
  @IsString() @IsNotEmpty() @MaxLength(10)
  plateNumber: string;

  @IsIn(['Aircon', 'Ordinary', 'Deluxe'], { message: 'busType must be Aircon, Ordinary or Deluxe.' })
  busType: string;

  @IsInt() @Min(1) @Max(80)
  seatCapacity: number;

  @IsString() @IsNotEmpty() @MaxLength(100)
  operatorName: string;
}

export class UpdateLocationDto {
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(-90, { message: 'currentLatitude must be between -90 and 90.' })
  @Max(90, { message: 'currentLatitude must be between -90 and 90.' })
  currentLatitude: number;

  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(-180, { message: 'currentLongitude must be between -180 and 180.' })
  @Max(180, { message: 'currentLongitude must be between -180 and 180.' })
  currentLongitude: number;
}
