import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  Validate,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import {
  AccommodationAgeRange,
  AccommodationOriginType,
  AccommodationTravelPurpose,
} from '../../../domain/entities';
import { OriginLocalityProvinceConstraint } from './origin-locality.validator';

class AgeRangeDto {
  @IsEnum(AccommodationAgeRange)
  ageRange!: AccommodationAgeRange;

  @IsInt()
  @Min(0)
  quantity!: number;
}

class TravelPurposeDto {
  @IsEnum(AccommodationTravelPurpose)
  purpose!: AccommodationTravelPurpose;

  @IsInt()
  @Min(0)
  quantity!: number;
}

class OriginDto {
  @IsEnum(AccommodationOriginType)
  type!: AccommodationOriginType;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Validate(OriginLocalityProvinceConstraint)
  locality?: string | null;

  @IsInt()
  @Min(0)
  quantity!: number;
}

export class CreateAccommodationDailyStatisticDto {
  @IsUUID()
  accommodationId!: string;

  @IsDateString()
  date!: string;

  @IsInt()
  @Min(0)
  totalGuests!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  occupiedRooms?: number | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AgeRangeDto)
  ageRanges!: AgeRangeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TravelPurposeDto)
  travelPurposes!: TravelPurposeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OriginDto)
  origins!: OriginDto[];
}
