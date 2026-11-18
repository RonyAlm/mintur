import { useAuth } from "@/modules/auth/hooks/useAuth"
import { hasPermission } from "@/lib/modules"
import OrganizationCard from "../components/OrganizationCard"
import OrganizationSummaryGrid from "../components/OrganizationSummaryGrid"
import OrganizationsEmptyState from "../components/OrganizationsEmptyState"
import { useOrganizationsOverview } from "../hooks/useOrganizationsOverview"
import { countMemberRoles } from "../utils/organization-member-counts"

export default function MyOrganizationsPage() {
  const { user } = useAuth()
  const canReadMembers = hasPermission(user, "organization_members:read")
  const canReadStatistics = hasPermission(user, "accommodation-statistics:read")

  const {
    memberships,
    membersByOrganization,
    accommodationsByOrganization,
    loading,
    error,
  } = useOrganizationsOverview(canReadMembers)

  const memberRoleCounts = countMemberRoles(memberships, membersByOrganization)
  const hasOrganizations = !loading && !error && memberships.length > 0

  return (
    <main className="mx-auto min-h-full w-full max-w-[1440px] space-y-6 px-4 py-6 md:px-7 md:py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Mis organizaciones</h1>
        <p className="text-sm text-muted-foreground md:text-base">
          Gestioná las organizaciones a las que pertenecés y accedé a sus estadísticas.
        </p>
      </header>

      {hasOrganizations && (
        <OrganizationSummaryGrid
          organizationCount={memberships.length}
          memberCount={memberRoleCounts.members}
          administratorCount={memberRoleCounts.administrators}
          operatorCount={memberRoleCounts.operators}
        />
      )}

      {loading && <p role="status" className="py-8 text-sm text-muted-foreground">Cargando organizaciones…</p>}

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      )}

      {!loading && !error && memberships.length === 0 && <OrganizationsEmptyState />}

      <div className="space-y-5">
        {memberships.map((membership) => (
          <OrganizationCard
            key={membership.organizationId}
            membership={membership}
            members={membersByOrganization[membership.organizationId]}
            accommodation={accommodationsByOrganization[membership.organizationId]}
            canReadMembers={canReadMembers}
            canReadStatistics={canReadStatistics}
          />
        ))}
      </div>
    </main>
  )
}
