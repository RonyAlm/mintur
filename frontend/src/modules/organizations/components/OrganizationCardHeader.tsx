import {
  Building2Icon,
  CheckCircle2Icon,
  MapPinIcon,
} from "lucide-react"
import type { Accommodation } from "@/modules/accommodations/types/accommodation.types"
import type { OrganizationMembership } from "../api/organizations.api"
import { accommodationTypeLabels, roleLabels } from "../constants/organization-labels"

export default function OrganizationCardHeader({
  membership,
  accommodation,
}: {
  membership: OrganizationMembership
  accommodation: Accommodation | null | undefined
}) {
  const { organizationId, role, organization } = membership
  const isAccommodation = organization?.type === "ACCOMMODATION"

  return (
    <div className="flex min-w-0 items-start gap-4">
      {accommodation?.image ? (
        <img
          src={accommodation.image}
          alt=""
          className="size-20 shrink-0 rounded-xl object-cover sm:size-28"
        />
      ) : (
        <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-700 sm:size-28 dark:from-emerald-950 dark:to-emerald-900 dark:text-emerald-300">
          <Building2Icon className="size-9" aria-hidden="true" />
        </div>
      )}

      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg font-semibold tracking-tight sm:text-2xl">
            {organization?.name ?? organizationId}
          </h2>
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${organization?.isActive ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>
            <CheckCircle2Icon className="size-3.5" aria-hidden="true" />
            {organization?.isActive ? "Activo" : "Inactivo"}
          </span>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            Tu rol: {roleLabels[role] ?? role}
          </span>
        </div>
        <a
          target="_blank" rel="noopener noreferrer"
          href={accommodation?.addressMap ? accommodation.addressMap : ``}
          className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground hover:text-green-700">
          <MapPinIcon className="size-4" aria-hidden="true" />
          <span>
            {isAccommodation
              ? accommodationTypeLabels[accommodation?.type ?? ""]
              ?? "Alojamiento" : "Organización"}
          </span>
          {accommodation?.locality
            && <>
              <span aria-hidden="true">·</span>
              <span>{accommodation.address},</span>
              <span>{accommodation.locality}
              </span>
            </>}
        </a>
        {organization?.description && (
          <p className="mt-2 line-clamp-2 max-w-4xl text-sm text-muted-foreground">
            {organization.description}
          </p>
        )}
      </div>
    </div>
  )
}
