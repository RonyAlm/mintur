jest.mock('../../../../modules/organizations/applications', () => ({
  OrganizationAccessService: class OrganizationAccessService {},
}));

import { GetAccommodationStatisticsSummaryUseCase } from './get-accommodation-statistics-summary.use-case';

describe('GetAccommodationStatisticsSummaryUseCase', () => {
  it('returns canonical ageRanges and keeps same-name origins with different types separate', async () => {
    const statistics = [
      {
        id: 'stat-1',
        totalGuests: 3,
        occupiedRooms: 1,
        ageRanges: [{ ageRange: 'AGE_18_30', quantity: 3 }],
        travelPurposes: [],
        origins: [
          { type: 'PROVINCE', name: 'Buenos Aires', quantity: 2 },
          { type: 'COUNTRY', name: 'Buenos Aires', quantity: 1 },
        ],
      },
    ];
    const accommodationStatisticRepository = {
      findByAccommodationId: jest.fn().mockResolvedValue(statistics),
    };
    const accommodationRepository = {
      findById: jest.fn().mockResolvedValue({
        organizationId: 'org-1',
        capacity: 5,
        totalRooms: 2,
      }),
    };
    const organizationAccessService = {
      isSystemAdmin: jest.fn().mockResolvedValue(true),
    };
    const useCase = new GetAccommodationStatisticsSummaryUseCase(
      accommodationStatisticRepository as never,
      accommodationRepository as never,
      organizationAccessService as never,
    );

    const result = await useCase.execute({
      currentUser: { id: 'user-1', roleId: 'admin' },
      accommodationId: 'accommodation-1',
      from: new Date('2026-10-01'),
      to: new Date('2026-10-31'),
    });

    expect(result.ageRanges).toEqual([{ statisticId: 'stat-1', ageRange: 'AGE_18_30', quantity: 3 }]);
    expect(result).not.toHaveProperty('ageRages');
    expect(result.origins).toEqual([
      { statisticId: 'stat-1', type: 'PROVINCE', name: 'Buenos Aires', quantity: 2 },
      { statisticId: 'stat-1', type: 'COUNTRY', name: 'Buenos Aires', quantity: 1 },
    ]);
    expect(result.capacityOccupancyPercentage).toBe(60);
    expect(result.roomsOccupancyPercentage).toBe(50);
  });

  it('does not expose occupancy to organization members', async () => {
    const accommodationStatisticRepository = {
      findByAccommodationId: jest.fn().mockResolvedValue([
        { id: 'stat-1', totalGuests: 3, ageRanges: [], travelPurposes: [], origins: [] },
      ]),
    };
    const accommodationRepository = {
      findById: jest.fn().mockResolvedValue({
        organizationId: 'org-1',
        capacity: 5,
        totalRooms: 2,
      }),
    };
    const organizationAccessService = {
      isSystemAdmin: jest.fn().mockResolvedValue(false),
      getMembership: jest.fn().mockResolvedValue({ id: 'membership-1', role: 'OPERATOR' }),
    };
    const useCase = new GetAccommodationStatisticsSummaryUseCase(
      accommodationStatisticRepository as never,
      accommodationRepository as never,
      organizationAccessService as never,
    );

    const result = await useCase.execute({
      currentUser: { id: 'user-1', roleId: 'member' },
      accommodationId: 'accommodation-1',
      from: new Date('2026-10-01'),
      to: new Date('2026-10-31'),
    });

    expect(result).not.toHaveProperty('capacityOccupancyPercentage');
    expect(result).not.toHaveProperty('roomsOccupancyPercentage');
  });

  it.each(['ADMIN', 'OWNER'])(
    'exposes occupancy to organization members with the %s role',
    async (role) => {
      const accommodationStatisticRepository = {
        findByAccommodationId: jest.fn().mockResolvedValue([
          { id: 'stat-1', totalGuests: 3, occupiedRooms: 1, ageRanges: [], travelPurposes: [], origins: [] },
        ]),
      };
      const accommodationRepository = {
        findById: jest.fn().mockResolvedValue({
          organizationId: 'org-1',
          capacity: 5,
          totalRooms: 2,
        }),
      };
      const organizationAccessService = {
        isSystemAdmin: jest.fn().mockResolvedValue(false),
        getMembership: jest.fn().mockResolvedValue({ id: 'membership-1', role }),
      };
      const useCase = new GetAccommodationStatisticsSummaryUseCase(
        accommodationStatisticRepository as never,
        accommodationRepository as never,
        organizationAccessService as never,
      );

      const result = await useCase.execute({
        currentUser: { id: 'user-1', roleId: 'member' },
        accommodationId: 'accommodation-1',
        from: new Date('2026-10-01'),
        to: new Date('2026-10-31'),
      });

      expect(result.capacityOccupancyPercentage).toBe(60);
      expect(result.roomsOccupancyPercentage).toBe(50);
    },
  );

  it('preserves locality for province origins and groups by locality', async () => {
    const statistics = [
      {
        id: 'stat-1',
        totalGuests: 2,
        ageRanges: [],
        travelPurposes: [],
        origins: [{ type: 'PROVINCE', name: 'Córdoba', locality: 'Carlos Paz', quantity: 2 }],
      },
      {
        id: 'stat-2',
        totalGuests: 1,
        ageRanges: [],
        travelPurposes: [],
        origins: [{ type: 'PROVINCE', name: 'Córdoba', locality: 'Córdoba', quantity: 1 }],
      },
    ];
    const accommodationStatisticRepository = {
      findByAccommodationId: jest.fn().mockResolvedValue(statistics),
    };
    const accommodationRepository = {
      findById: jest.fn().mockResolvedValue({ organizationId: 'org-1' }),
    };
    const organizationAccessService = {
      isSystemAdmin: jest.fn().mockResolvedValue(true),
    };
    const useCase = new GetAccommodationStatisticsSummaryUseCase(
      accommodationStatisticRepository as never,
      accommodationRepository as never,
      organizationAccessService as never,
    );

    const result = await useCase.execute({
      currentUser: { id: 'user-1', roleId: 'admin' },
      accommodationId: 'accommodation-1',
      from: new Date('2026-10-01'),
      to: new Date('2026-10-31'),
    });

    expect(result.origins).toEqual([
      { statisticId: 'stat-1', type: 'PROVINCE', name: 'Córdoba', locality: 'Carlos Paz', quantity: 2 },
      { statisticId: 'stat-2', type: 'PROVINCE', name: 'Córdoba', locality: 'Córdoba', quantity: 1 },
    ]);
  });
});
