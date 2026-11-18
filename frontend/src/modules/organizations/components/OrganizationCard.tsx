import { Card } from "@/components/ui/card"
import type { Accommodation } from "@/modules/accommodations/types/accommodation.types"
import type { OrganizationMember, OrganizationMembership } from "../api/organizations.api"
import AccommodationDetailsList from "./AccommodationDetailsList"
import OrganizationCardHeader from "./OrganizationCardHeader"
import OrganizationMembersPanel from "./OrganizationMembersPanel"
import OrganizationStatisticsCta from "./OrganizationStatisticsCta"

export default function OrganizationCard({
  membership,
  members,
  accommodation,
  canReadMembers,
  canReadStatistics,
}: {
  membership: OrganizationMembership
  members: OrganizationMember[] | null | undefined
  accommodation: Accommodation | null | undefined
  canReadMembers: boolean
  canReadStatistics: boolean
}) {
  const { organizationId, role, organization } = membership
  const canManageMembers = role === "OWNER" || role === "ADMIN"
  const isAccommodation = organization?.type === "ACCOMMODATION"
  const organizationName = organization?.name ?? "la organización"

  return (
    <Card className="overflow-hidden rounded-2xl border-border/80 bg-card/95">
      <div className="flex flex-col gap-5 p-4 md:p-6">
        <OrganizationCardHeader membership={membership} accommodation={accommodation} />

        {isAccommodation && (
          <div className="grid gap-4 border-t border-border/70 pt-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
            <AccommodationDetailsList accommodation={accommodation} organizationId={organizationId} />

            <div className="space-y-4">
              {canReadStatistics && accommodation && (
                <OrganizationStatisticsCta
                  accommodationId={accommodation.id}
                  organizationName={organization?.name ?? organizationId}
                />
              )}

              {canManageMembers && canReadMembers && (
                <OrganizationMembersPanel members={members} organizationName={organizationName} />
              )}
            </div>
          </div>
        )}

        {!isAccommodation && canManageMembers && canReadMembers && (
          <div className="border-t border-border/70 pt-4">
            <OrganizationMembersPanel members={members} organizationName={organizationName} />
          </div>
        )}
      </div>
    </Card>
  )
}
