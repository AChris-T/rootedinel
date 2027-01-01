import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';

const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

export class RegisterDto {
  @Trim()
  @IsString()
  @Length(3, 80)
  fullName: string;

  // 10 to 15 digits, with any spaces, dashes, brackets or plus signs between them
  @Trim()
  @IsString()
  @MaxLength(25)
  @Matches(/^[\s()+-]*(\d[\s()+-]*){10,15}$/)
  phone: string;

  @Trim()
  @IsString()
  @MaxLength(120)
  @IsEmail()
  email: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  invitedBy: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  relationship: string;

  @Trim()
  @IsString()
  @MaxLength(500)
  message: string;
}

export class StatusDto {
  @IsIn(['pending', 'approved', 'declined'])
  status: 'pending' | 'approved' | 'declined';
}

export class CheckInDto {
  @Trim()
  @IsString()
  @Length(1, 40)
  code: string;
}
