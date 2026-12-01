import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import {
  AccommodationAgeRange,
  AccommodationDailyStatistic,
  AccommodationOriginType,
  AccommodationStatisticRepository,
  AccommodationTravelPurpose,
} from '../../domain';
import { OrganizationAccessService } from '../../../../modules/organizations/applications';
import { AccommodationRepository } from '../../../../modules/accommodations/domain';

export interface GetAllAccommodationsStatisticsSummaryInput {
  currentUser: { id: string; roleId: string };
  from: Date;
  to: Date;
}

export interface GetAllAccommodationsStatisticsSummary {
  from: Date;
  to: Date;
  totalGuests: number;
  totalRecords: number;
  accomodationsCount: number;
  capacityOccupancyPercentage: number | null;
  roomsOccupancyPercentage: number | null;
  ageRanges: {
    ageRange: AccommodationAgeRange;
    quantity: number;
  }[];
  travelPurposes: {
    purpose: AccommodationTravelPurpose;
    quantity: number;
  }[];
  origins: {
    type: AccommodationOriginType;
    name: string;
    locality?: string | null;
    quantity: number;
  }[];
}

@Injectable()
export class GetAllAccommodationsStatisticsSummaryUseCase {
  constructor(
    private readonly accommodationStatisticRepository: AccommodationStatisticRepository,
    private readonly accommodationRepository: AccommodationRepository,
    private readonly organizationAccessService: OrganizationAccessService,
  ) {}

  async execute(input: GetAllAccommodationsStatisticsSummaryInput) {
    if (input.from > input.to)
      throw new ConflictException('La fecha de inicio es mayor que la de fin');

    const isAdminSystem = await this.organizationAccessService.isSystemAdmin(
      input.currentUser.roleId,
    );

    if (!isAdminSystem)
      throw new ForbiddenException(
        'No tienes permisos para consultar las estadísticas globales',
      );

    const statistics = await this.accommodationStatisticRepository.findAll(
      input.from,
      input.to,
    );
    const accommodations = await this.accommodationRepository.findAll();
    const accommodationsById = new Map(
      accommodations.map((accommodation) => [accommodation.id, accommodation]),
    );

    return {
      from: input.from,
      to: input.to,
      totalGuests: statistics.reduce((acc, stat) => acc + stat.totalGuests, 0),
      totalRecords: statistics.length,
      accomodationsCount: new Set(
        statistics.map((stat) => stat.accommodationId),
      ).size,
      capacityOccupancyPercentage: this.calculateOccupancyPercentage(
        statistics,
        accommodationsById,
        'capacity',
      ),
      roomsOccupancyPercentage: this.calculateRoomsOccupancyPercentage(
        statistics,
        accommodationsById,
      ),
      ageRanges: this.aggregateAgeRanges(statistics),
      travelPurposes: this.aggregateTravelPurposes(statistics),
      origins: this.aggregateOrigins(statistics),
    };
  }

  private calculateOccupancyPercentage(
    statistics: AccommodationDailyStatistic[],
    accommodationsById: Map<string, { capacity?: number; totalRooms?: number }>,
    field: 'capacity',
  ): number | null {
    let guests = 0;
    let available = 0;

    for (const statistic of statistics) {
      const value = accommodationsById.get(statistic.accommodationId)?.[field];
      if (!value || value <= 0) continue;

      guests += statistic.totalGuests;
      available += value;
    }

    return available ? (guests / available) * 100 : null;
  }

  private calculateRoomsOccupancyPercentage(
    statistics: AccommodationDailyStatistic[],
    accommodationsById: Map<string, { capacity?: number; totalRooms?: number }>,
  ): number | null {
    let occupiedRooms = 0;
    let availableRooms = 0;

    for (const statistic of statistics) {
      if (statistic.occupiedRooms == null) continue;

      const totalRooms = accommodationsById.get(statistic.accommodationId)
        ?.totalRooms;
      if (!totalRooms || totalRooms <= 0) continue;

      occupiedRooms += statistic.occupiedRooms;
      availableRooms += totalRooms;
    }

    return availableRooms ? (occupiedRooms / availableRooms) * 100 : null;
  }

  private aggregateAgeRanges(statistics: AccommodationDailyStatistic[]) {
    const quantities = new Map<AccommodationAgeRange, number>();

    for (const stat of statistics) {
      for (const ageRange of stat.ageRanges) {
        const quantity = quantities.get(ageRange.ageRange) || 0;
        quantities.set(ageRange.ageRange, quantity + ageRange.quantity);
      }
    }

    return Array.from(quantities.entries()).map(([ageRange, quantity]) => ({
      ageRange,
      quantity,
    }));
  }

  private aggregateTravelPurposes(statistics: AccommodationDailyStatistic[]) {
    const quantities = new Map<AccommodationTravelPurpose, number>();

    for (const stat of statistics) {
      for (const travelPurpose of stat.travelPurposes) {
        const quantity = quantities.get(travelPurpose.purpose) || 0;
        quantities.set(
          travelPurpose.purpose,
          quantity + travelPurpose.quantity,
        );
      }
    }

    return Array.from(quantities.entries()).map(
      ([travelPurpose, quantity]) => ({
        purpose: travelPurpose,
        quantity,
      }),
    );
  }

  private aggregateOrigins(statistics: AccommodationDailyStatistic[]) {
    const quantities = new Map<
      string,
      {
        type: AccommodationOriginType;
        name: string;
        locality?: string | null;
        quantity: number;
      }
    >();

    for (const stat of statistics) {
      for (const origin of stat.origins) {
        const locality = origin.locality?.trim() || null;
        const key = `${origin.type}\u0000${origin.name}\u0000${locality ?? ''}`;
        const aggregated = quantities.get(key);
        if (aggregated) {
          aggregated.quantity += origin.quantity;
        } else {
          quantities.set(key, {
            type: origin.type,
            name: origin.name,
            ...(locality ? { locality } : {}),
            quantity: origin.quantity,
          });
        }
      }
    }

    return Array.from(quantities.values());
  }
}
