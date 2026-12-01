jest.mock('../../../../modules/organizations/applications', () => ({
  OrganizationAccessService: class OrganizationAccessService {},
}));

import { GetAllAccommodationsStatisticsSummaryUseCase } from './get-all-accommodations-statistics-summary.use-case';

describe('GetAllAccommodationsStatisticsSummaryUseCase', () => {
  it('keeps the origin name and aggregates by type and name', async () => {
    const statistics = [
      {
        id: 'stat-1',
        accommodationId: 'accommodation-1',
        totalGuests: 3,
        ageRanges: [],
        travelPurposes: [],
        origins: [
          { type: 'PROVINCE', name: 'Formosa', quantity: 2 },
          { type: 'COUNTRY', name: 'Brasil', quantity: 1 },
        ],
      },
      {
        id: 'stat-2',
        accommodationId: 'accommodation-2',
        totalGuests: 2,
        ageRanges: [],
        travelPurposes: [],
        origins: [{ type: 'PROVINCE', name: 'Formosa', quantity: 2 }],
      },
    ];
    const accommodationStatisticRepository = {
      findAll: jest.fn().mockResolvedValue(statistics),
    };
    const accommodationRepository = {
      findAll: jest.fn().mockResolvedValue([]),
    };
    const organizationAccessService = {
      isSystemAdmin: jest.fn().mockResolvedValue(true),
    };
    const useCase = new GetAllAccommodationsStatisticsSummaryUseCase(
      accommodationStatisticRepository as never,
      accommodationRepository as never,
      organizationAccessService as never,
    );

    const result = await useCase.execute({
      currentUser: { id: 'user-1', roleId: 'admin' },
      from: new Date('2026-10-01'),
      to: new Date('2026-10-31'),
    });

    expect(result.origins).toEqual([
      { type: 'PROVINCE', name: 'Formosa', quantity: 4 },
      { type: 'COUNTRY', name: 'Brasil', quantity: 1 },
    ]);
  });

  it('groups province origins by locality when present', async () => {
    const statistics = [
      {
        id: 'stat-1',
        accommodationId: 'accommodation-1',
        totalGuests: 2,
        ageRanges: [],
        travelPurposes: [],
        origins: [{ type: 'PROVINCE', name: 'Córdoba', locality: 'Carlos Paz', quantity: 2 }],
      },
      {
        id: 'stat-2',
        accommodationId: 'accommodation-1',
        totalGuests: 2,
        ageRanges: [],
        travelPurposes: [],
        origins: [
          { type: 'PROVINCE', name: 'Córdoba', locality: 'Carlos Paz', quantity: 1 },
          { type: 'PROVINCE', name: 'Córdoba', locality: 'Córdoba', quantity: 1 },
        ],
      },
    ];
    const accommodationStatisticRepository = {
      findAll: jest.fn().mockResolvedValue(statistics),
    };
    const accommodationRepository = {
      findAll: jest.fn().mockResolvedValue([]),
    };
    const organizationAccessService = {
      isSystemAdmin: jest.fn().mockResolvedValue(true),
    };
    const useCase = new GetAllAccommodationsStatisticsSummaryUseCase(
      accommodationStatisticRepository as never,
      accommodationRepository as never,
      organizationAccessService as never,
    );

    const result = await useCase.execute({
      currentUser: { id: 'user-1', roleId: 'admin' },
      from: new Date('2026-10-01'),
      to: new Date('2026-10-31'),
    });

    expect(result.origins).toEqual([
      { type: 'PROVINCE', name: 'Córdoba', locality: 'Carlos Paz', quantity: 3 },
      { type: 'PROVINCE', name: 'Córdoba', locality: 'Córdoba', quantity: 1 },
    ]);
  });

  it('calculates system-wide occupancy from every statistic with configured capacity and rooms', async () => {
    const accommodationStatisticRepository = {
      findAll: jest.fn().mockResolvedValue([
        { id: 'stat-1', accommodationId: 'accommodation-1', totalGuests: 5, occupiedRooms: 2, ageRanges: [], travelPurposes: [], origins: [] },
        { id: 'stat-2', accommodationId: 'accommodation-1', totalGuests: 10, occupiedRooms: 3, ageRanges: [], travelPurposes: [], origins: [] },
        { id: 'stat-3', accommodationId: 'accommodation-2', totalGuests: 9, occupiedRooms: 5, ageRanges: [], travelPurposes: [], origins: [] },
      ]),
    };
    const accommodationRepository = {
      findAll: jest.fn().mockResolvedValue([
        { id: 'accommodation-1', capacity: 20, totalRooms: 4 },
        { id: 'accommodation-2', capacity: 0, totalRooms: null },
      ]),
    };
    const organizationAccessService = {
      isSystemAdmin: jest.fn().mockResolvedValue(true),
    };
    const useCase = new GetAllAccommodationsStatisticsSummaryUseCase(
      accommodationStatisticRepository as never,
      accommodationRepository as never,
      organizationAccessService as never,
    );

    const result = await useCase.execute({
      currentUser: { id: 'user-1', roleId: 'admin' },
      from: new Date('2026-10-01'),
      to: new Date('2026-10-31'),
    });

    expect(result.capacityOccupancyPercentage).toBe(37.5);
    expect(result.roomsOccupancyPercentage).toBe(62.5);
  });
});
