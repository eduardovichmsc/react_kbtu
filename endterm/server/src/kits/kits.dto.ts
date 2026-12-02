import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export const KIT_PURPOSES = [
  'interview', 'wedding', 'music_video', 'commercial', 'vlog', 'documentary', 'photo', 'other',
] as const;

export class KitItemDto {
  @IsInt()
  @Min(1)
  equipmentId: number;

  @IsInt()
  @Min(1)
  @Max(5)
  quantity: number;
}

export class CreateKitDto {
  @IsString()
  @Length(2, 60, { message: 'Название: от 2 до 60 символов' })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsIn(KIT_PURPOSES, { message: 'Выберите тип съёмки' })
  purpose: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Добавьте хотя бы одну позицию' })
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => KitItemDto)
  items: KitItemDto[];
}

export class UpdateKitDto {
  @IsOptional()
  @IsString()
  @Length(2, 60, { message: 'Название: от 2 до 60 символов' })
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsIn(KIT_PURPOSES)
  purpose?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1, { message: 'Добавьте хотя бы одну позицию' })
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => KitItemDto)
  items?: KitItemDto[];
}
