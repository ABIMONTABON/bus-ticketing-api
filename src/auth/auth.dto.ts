import { IsEmail, IsNotEmpty, IsString, IsStrongPassword, Matches, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsString() @IsNotEmpty() @MaxLength(50)
  firstName: string;

  @IsString() @IsNotEmpty() @MaxLength(50)
  lastName: string;

  @IsEmail() @MaxLength(100)
  email: string;

  @Matches(/^\+?[0-9]{7,14}$/, { message: 'phoneNumber must be 7-15 digits (an optional leading + is allowed).' })
  phoneNumber: string;

  // Lab 6 password policy: min 8, upper, lower, number, symbol.
  @IsStrongPassword(
    { minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 },
    { message: 'password must be at least 8 characters with upper, lower, number and symbol.' },
  )
  @MaxLength(72) // bcrypt only uses the first 72 bytes
  password: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString() @IsNotEmpty()
  password: string;
}

export class RefreshDto {
  @IsString() @IsNotEmpty()
  refreshToken: string;
}
