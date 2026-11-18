import type { OrganizationMembership } from "../api/organizations.api"
import type { OrganizationMembersState } from "../types/organization-overview.types"

export type MemberRoleCounts = {
  members: number
  administrators: number
  operators: number
}

/**
 * Counts people per role across the user's organizations.
 *
 * The role of the current user's membership is not the organization's member
 * count: an ADMIN organization can still have operators. Member lists are used
 * when they were loaded, and the current user's own membership is added when
 * their list is unavailable (for example, when they are only an OPERATOR).
 */
export function countMemberRoles(
  memberships: OrganizationMembership[],
  membersByOrganization: OrganizationMembersState,
): MemberRoleCounts {
  return memberships.reduce<MemberRoleCounts>(
    (counts, membership) => {
      const members = membersByOrganization[membership.organizationId]
      const memberRoles = members?.map((member) => member.role) ?? []
      const includesCurrentUser = members?.some((member) => member.user.id === membership.userId) ?? false
      const roles = includesCurrentUser ? memberRoles : [...memberRoles, membership.role]

      counts.members += roles.length
      for (const role of roles) {
        if (role === "OPERATOR") counts.operators += 1
        else counts.administrators += 1
      }

      return counts
    },
    { members: 0, administrators: 0, operators: 0 },
  )
}
