import { Injectable } from '@nestjs/common';
import {
  AccommodationDailyStatistic,
  AccommodationStatisticAgeRange,
  AccommodationStatisticOrigin,
  AccommodationStatisticRepository,
  AccommodationStatisticTravelPurpose,
} from '../../domain';
import { OrganizationAccessService } from '../../../../modules/organizations/applications';
import { OrganizationMemberRole } from '../../../../modules/organizations/domain';
import { AccommodationRepository } from '../../../../modules/accommodations/domain';

export interface GetAccommodationStatisticsSummaryInput {
  currentUser: { id: string; roleId: string };

  accommodationId: string;

  from: Date;
  to: Date;
}

@Injectable()
export class GetAccommodationStatisticsSummaryUseCase {
  constructor(
    private readonly accommodationStatisticRepository: AccommodationStatisticRepository,
    private readonly accommodationRepository: AccommodationRepository,
    private readonly organizationAccessService: OrganizationAccessService,
  ) {}

  async execute(input: GetAccommodationStatisticsSummaryInput) {
    const accommodation = await this.accommodationRepository.findById(
      input.accommodationId,
    );
    if (!accommodation) throw new Error('El alojamiento no existe');

    const isSystemAdmin = await this.organizationAccessService.isSystemAdmin(
      input.currentUser.roleId,
    );

    let canViewOccupancy = isSystemAdmin;
    if (!isSystemAdmin) {
      const membership = await this.organizationAccessService.getMembership(
        input.currentUser.id,
        accommodation.organizationId,
      );
      canViewOccupancy =
        membership.role === OrganizationMemberRole.ADMIN ||
        membership.role === OrganizationMemberRole.OWNER;
    }

    const statistics =
      await this.accommodationStatisticRepository.findByAccommodationId(
        input.accommodationId,
        input.from,
        input.to,
      );

    return {
      from: input.from,
      to: input.to,

      totalGuests: statistics.reduce((acc, stat) => acc + stat.totalGuests, 0),
      ...(canViewOccupancy
        ? {
            capacityOccupancyPercentage: this.calculateOccupancyPercentage(
              statistics,
              accommodation.capacity,
            ),
            roomsOccupancyPercentage: this.calculateRoomsOccupancyPercentage(
              statistics,
              accommodation.totalRooms,
            ),
          }
        : {}),

      ageRanges: this.aggregateAgeRanges(statistics),
      travelPurposes: this.aggregateTravelPurposes(statistics),
      origins: this.aggregateOrigins(statistics),
    };
  }

  private calculateOccupancyPercentage(
    statistics: AccommodationDailyStatistic[],
    availablePerRecord: number | undefined,
  ): number | null {
    if (!availablePerRecord || availablePerRecord <= 0 || statistics.length === 0)
      return null;

    const totalGuests = statistics.reduce(
      (total, statistic) => total + statistic.totalGuests,
      0,
    );

    return (totalGuests / (availablePerRecord * statistics.length)) * 100;
  }

  private calculateRoomsOccupancyPercentage(
    statistics: AccommodationDailyStatistic[],
    totalRooms: number | undefined,
  ): number | null {
    if (!totalRooms || totalRooms <= 0) return null;

    const recordsWithRooms = statistics.filter(
      (statistic) => statistic.occupiedRooms != null,
    );
    if (recordsWithRooms.length === 0) return null;

    const occupiedRooms = recordsWithRooms.reduce(
      (total, statistic) => total + (statistic.occupiedRooms ?? 0),
      0,
    );

    return (occupiedRooms / (totalRooms * recordsWithRooms.length)) * 100;
  }

  private aggregateAgeRanges(statistics: AccommodationDailyStatistic[]) {
    const ageRanges: AccommodationStatisticAgeRange[] = [];

    statistics.forEach((stat) => {
      stat.ageRanges.forEach((ageRange) => {
        const existingRange = ageRanges.find(
          (r) => r.ageRange === ageRange.ageRange,
        );
        if (existingRange) {
          existingRange.quantity += ageRange.quantity;
        } else {
          ageRanges.push({
            statisticId: stat.id,
            ageRange: ageRange.ageRange,
            quantity: ageRange.quantity,
          });
        }
      });
    });

    return ageRanges;
  }

  private aggregateOrigins(statistics: AccommodationDailyStatistic[]) {
    const origins: AccommodationStatisticOrigin[] = [];

    statistics.forEach((stat) => {
      stat.origins.forEach((origin) => {
        const locality = origin.locality?.trim() || null;
        const existingOrigin = origins.find(
          (o) =>
            o.type === origin.type &&
            o.name === origin.name &&
            (o.locality ?? null) === locality,
        );
        if (existingOrigin) {
          existingOrigin.quantity += origin.quantity;
        } else {
          origins.push({
            statisticId: stat.id,
            type: origin.type,
            name: origin.name,
            ...(locality ? { locality } : {}),
            quantity: origin.quantity,
          });
        }
      });
    });

    return origins;
  }

  private aggregateTravelPurposes(statistics: AccommodationDailyStatistic[]) {
    const travelPurposes: AccommodationStatisticTravelPurpose[] = [];

    statistics.forEach((stat) => {
      stat.travelPurposes.forEach((travelPurpose) => {
        const existingTravelPurpose = travelPurposes.find(
          (tp) => tp.purpose === travelPurpose.purpose,
        );
        if (existingTravelPurpose) {
          existingTravelPurpose.quantity += travelPurpose.quantity;
        } else {
          travelPurposes.push({
            statisticId: stat.id,
            purpose: travelPurpose.purpose,
            quantity: travelPurpose.quantity,
          });
        }
      });
    });

    return travelPurposes;
  }
}
