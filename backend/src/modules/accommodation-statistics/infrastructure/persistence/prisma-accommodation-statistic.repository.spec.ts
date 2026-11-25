jest.mock('../../../../modules/prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import { PrismaAccommodationStatisticRepository } from './prisma-accommodation-statistic.repository';

describe('PrismaAccommodationStatisticRepository', () => {
  const baseStatistic = {
    id: 'statistic-1',
    accommodationId: 'accommodation-1',
    date: new Date('2026-11-19T00:00:00.000Z'),
    totalGuests: 1,
    ageRanges: [],
    travelPurposes: [],
    origins: [
      {
        statisticId: 'statistic-1',
        type: 'PROVINCE',
        name: 'Formosa',
        locality: 'Clorinda',
        quantity: 1,
      },
    ],
    createdAt: new Date('2026-11-19T00:00:00.000Z'),
    updatedAt: new Date('2026-11-19T00:00:00.000Z'),
  };

  function createRepository() {
    const createdRecord = {
      ...baseStatistic,
      ageRanges: [],
      travelPurposes: [],
      origins: baseStatistic.origins,
    };
    const transactionClient = {
      accommodationDailyStatistic: {
        create: jest.fn().mockResolvedValue(createdRecord),
        update: jest.fn().mockResolvedValue(createdRecord),
      },
      accommodationStatisticAgeRange: { deleteMany: jest.fn() },
      accommodationStatisticTravelPurpose: { deleteMany: jest.fn() },
      accommodationStatisticOrigin: { deleteMany: jest.fn() },
    };
    const prismaService = {
      $transaction: jest.fn(
        (operation: (client: typeof transactionClient) => unknown) =>
          operation(transactionClient),
      ),
    };

    return {
      repository: new PrismaAccommodationStatisticRepository(
        prismaService as never,
      ),
      transactionClient,
    };
  }

  it('persists locality for a province origin on create', async () => {
    const { repository, transactionClient } = createRepository();

    await repository.create(baseStatistic as never);

    expect(
      transactionClient.accommodationDailyStatistic.create,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          origins: {
            create: [
              expect.objectContaining({
                type: 'PROVINCE',
                name: 'Formosa',
                locality: 'Clorinda',
                quantity: 1,
              }),
            ],
          },
        }),
      }),
    );
  });

  it('persists locality for a province origin on update', async () => {
    const { repository, transactionClient } = createRepository();

    await repository.update(baseStatistic as never);

    expect(
      transactionClient.accommodationDailyStatistic.update,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          origins: {
            create: [
              expect.objectContaining({
                type: 'PROVINCE',
                name: 'Formosa',
                locality: 'Clorinda',
                quantity: 1,
              }),
            ],
          },
        }),
      }),
    );
  });
});
