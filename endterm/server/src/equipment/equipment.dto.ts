import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const CATEGORIES = [
  'cameras', 'lenses', 'light', 'sound', 'drones', 'stabilizers', 'stands', 'softboxes',
  'displays', 'filters', 'cages', 'batteries', 'data_cards', 'cables', 'misc',
] as const;
export const CITIES = ['almaty', 'astana'] as const;
export const CONDITIONS = ['new', 'excellent', 'good'] as const;
export const SORT_FIELDS = ['popular', 'price', 'rating', 'title', 'newest'] as const;

/** "a,b,c" -> ["a","b","c"]; also accepts repeated query params. */
const toList = ({ value }: { value: unknown }) =>
  value === undefined || value === ''
    ? undefined
    : (Array.isArray(value) ? value : String(value).split(','))
        .map((v) => String(v).trim())
        .filter(Boolean);

/**
 * GET /api/equipment query parameters.
 * Example: ?q=sony&category=cameras,lenses&brand=Sony&city=almaty&minPrice=5000&sort=price&order=asc&page=2&limit=12
 */
export class EquipmentQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @Transform(toList)
  @IsIn(CATEGORIES, { each: true })
  category?: string[];

  @IsOptional()
  @Transform(toList)
  @IsString({ each: true })
  brand?: string[];

  @IsOptional()
  @Transform(toList)
  @IsString({ each: true })
  mount?: string[];

  @IsOptional()
  @IsIn(CITIES)
  city?: string;

  @IsOptional()
  @Transform(toList)
  @IsIn(CONDITIONS, { each: true })
  condition?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;

  /** Only items with more than one unit (can be rented in quantity). */
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  multiStock?: boolean;

  @IsOptional()
  @IsIn(SORT_FIELDS)
  sort: (typeof SORT_FIELDS)[number] = 'popular';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(48)
  limit: number = 12;
}

export class AvailabilityQueryDto {
  @IsDateString()
  from: string;

  @IsDateString()
  to: string;
}
