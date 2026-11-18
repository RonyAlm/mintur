import type { Accommodation } from "@/modules/accommodations/types/accommodation.types"
import type { OrganizationMember } from "../api/organizations.api"

/** Member list per organization: `undefined` while loading, `null` when the request failed. */
export type OrganizationMembersState = Record<string, OrganizationMember[] | null>

/** Accommodation per organization: `undefined` while loading, `null` when the request failed. */
export type OrganizationAccommodationState = Record<string, Accommodation | null>
