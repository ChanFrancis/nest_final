import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WatchStatus } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateMovieDto {
  @ApiProperty({ example: 'Inception' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Sci-Fi' })
  @IsString()
  @IsOptional()
  genre?: string;

  @ApiPropertyOptional({ enum: WatchStatus, default: WatchStatus.WANT_TO_WATCH })
  @IsEnum(WatchStatus)
  @IsOptional()
  status?: WatchStatus;

  @ApiPropertyOptional({ example: 8, minimum: 1, maximum: 10 })
  @IsInt()
  @Min(1)
  @Max(10)
  @IsOptional()
  rating?: number;

  @ApiPropertyOptional({ example: 'Un film excellent sur les rêves.' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ example: 'Inception.jpg' })
  @IsString()
  @IsOptional()
  posterImage?: string;
}
