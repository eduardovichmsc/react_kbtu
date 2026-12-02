import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { KitItemDto } from '../kits/kits.dto.js';

export const RENTAL_STATUSES = ['booked', 'active', 'returned', 'cancelled'] as const;

/** Book either a saved kit (`kitId`) or a list of items. */
export class CreateRentalDto {
  @IsOptional()
  @IsInt()
  kitId?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => KitItemDto)
  items?: KitItemDto[];

  @IsDateString({}, { message: 'Укажите дату начала' })
  startDate: string;

  @IsDateString({}, { message: 'Укажите дату окончания' })
  endDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}

export class UpdateRentalDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}

export class ReturnRentalDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  damageFee?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}

export class RentalsQueryDto {
  @IsOptional()
  @IsIn(RENTAL_STATUSES)
  status?: string;
}
