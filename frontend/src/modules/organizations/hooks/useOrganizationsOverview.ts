import { useEffect, useState } from "react"
import { accommodationsApi } from "@/modules/accommodations/api/accommodations.api"
import { organizationsApi, type OrganizationMembership } from "../api/organizations.api"
import type {
  OrganizationAccommodationState,
  OrganizationMembersState,
} from "../types/organization-overview.types"

/**
 * Loads the organizations the current user belongs to, plus the accommodation
 * and member data needed to render each organization card.
 */
export function useOrganizationsOverview(canReadMembers: boolean) {
  const [memberships, setMemberships] = useState<OrganizationMembership[]>([])
  const [membersByOrganization, setMembersByOrganization] = useState<OrganizationMembersState>({})
  const [accommodationsByOrganization, setAccommodationsByOrganization] = useState<OrganizationAccommodationState>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadOrganizations() {
      setLoading(true)
      setError(null)
      setMemberships([])
      setMembersByOrganization({})
      setAccommodationsByOrganization({})
      try {
        const result = await organizationsApi.listMine()
        if (cancelled) return
        setMemberships(result)

        const accommodationOrganizations = result.filter(
          ({ organization }) => organization?.type === "ACCOMMODATION",
        )
        const accommodationResults = await Promise.all(
          accommodationOrganizations.map(async ({ organizationId }) => {
            try {
              return [organizationId, await accommodationsApi.getByOrganization(organizationId)] as const
            } catch {
              return [organizationId, null] as const
            }
          }),
        )
        if (!cancelled) setAccommodationsByOrganization(Object.fromEntries(accommodationResults))

        const manageable = result.filter(
          ({ role }) => role === "OWNER" || role === "ADMIN",
        )
        if (canReadMembers && manageable.length > 0) {
          const memberResults = await Promise.all(
            manageable.map(async ({ organizationId }) => {
              try {
                return [organizationId, await organizationsApi.listMembers(organizationId)] as const
              } catch {
                return [organizationId, null] as const
              }
            }),
          )
          if (!cancelled) setMembersByOrganization(Object.fromEntries(memberResults))
        }
      } catch {
        if (!cancelled) setError("No se pudieron cargar tus organizaciones. Inténtalo nuevamente.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadOrganizations()
    return () => { cancelled = true }
  }, [canReadMembers])

  return {
    memberships,
    membersByOrganization,
    accommodationsByOrganization,
    loading,
    error,
  }
}
