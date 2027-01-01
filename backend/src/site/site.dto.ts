import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

export class StoryDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  text: string;

  @Trim()
  @IsString()
  @MaxLength(100)
  reference: string;
}

export class AltDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  alt: string;
}

export class NewPhotoDto extends AltDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10_000)
  width: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10_000)
  height: number;
}

export class MoveDto {
  @IsIn([-1, 1])
  by: -1 | 1;
}
