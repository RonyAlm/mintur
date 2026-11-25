import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { AccommodationOriginType } from '../../../domain/entities';

@ValidatorConstraint({ name: 'originLocalityRequiresProvince', async: false })
export class OriginLocalityProvinceConstraint implements ValidatorConstraintInterface {
  validate(locality: unknown, args: ValidationArguments) {
    if (locality === undefined || locality === null) return true;

    const origin = args.object as { type?: AccommodationOriginType };
    return origin.type === AccommodationOriginType.PROVINCE;
  }

  defaultMessage() {
    return 'Locality can only be provided for province origins';
  }
}
