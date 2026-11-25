import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateAccommodationDailyStatisticDto } from './create-accommodation-daily-statistic.dto';
import { UpdateAccommodationDailyStatisticDto } from './update-accommodation-daily-statistic.dto';

describe('Accommodation daily statistic DTO locality contract', () => {
  it.each([
    ['create', CreateAccommodationDailyStatisticDto],
    ['update', UpdateAccommodationDailyStatisticDto],
  ])(
    'accepts optional locality in a province origin for %s',
    async (_name, Dto) => {
      const body = {
        ...(Dto === CreateAccommodationDailyStatisticDto
          ? {
              accommodationId: '11111111-1111-4111-8111-111111111111',
              date: '2026-11-19',
            }
          : {}),
        totalGuests: 1,
        ageRanges: [{ ageRange: 'AGE_18_30', quantity: 1 }],
        travelPurposes: [{ purpose: 'TOURISM', quantity: 1 }],
        origins: [
          {
            type: 'PROVINCE',
            name: 'Formosa',
            locality: 'Clorinda',
            quantity: 1,
          },
        ],
      };
      const dto = plainToInstance(Dto, body);

      const errors = await validate(dto, { whitelist: true });

      expect(errors).toHaveLength(0);
      expect(dto.origins[0].locality).toBe('Clorinda');
    },
  );

  it('rejects locality on a country origin', async () => {
    const dto = plainToInstance(CreateAccommodationDailyStatisticDto, {
      accommodationId: '11111111-1111-4111-8111-111111111111',
      date: '2026-11-19',
      totalGuests: 1,
      ageRanges: [{ ageRange: 'AGE_18_30', quantity: 1 }],
      travelPurposes: [{ purpose: 'TOURISM', quantity: 1 }],
      origins: [
        {
          type: 'COUNTRY',
          name: 'Paraguay',
          locality: 'Clorinda',
          quantity: 1,
        },
      ],
    });

    const errors = await validate(dto, { whitelist: true });

    expect(errors).toHaveLength(1);
    expect(
      errors[0].children?.[0].children?.some(
        (error) => error.property === 'locality',
      ),
    ).toBe(true);
  });
});
