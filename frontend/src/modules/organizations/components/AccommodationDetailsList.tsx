import {
  BedDoubleIcon,
  Building2Icon,
  CheckCircle2Icon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UsersIcon,
} from "lucide-react"
import type { Accommodation } from "@/modules/accommodations/types/accommodation.types"
import { accommodationTypeLabels } from "../constants/organization-labels"

function AccommodationInfoRow({
  icon,
  label,
  value,
  link,
  isLink,
}: {
  icon: React.ReactNode
  label: string
  value: string | number | null
  link?: string
  isLink?: boolean
}) {
  if (isLink && link) {
    return (
      <div className="flex min-w-0 items-start gap-3 border-b border-border/60 py-2.5 last:border-b-0">
        <span className="mt-0.5 text-muted-foreground" aria-hidden="true">{icon}</span>
        <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-3">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="truncate text-sm font-semibold text-foreground">
            <a className="hover:underline hover:text-green-600" target="_blank" rel="noopener noreferrer" href={link}>{value ?? "No especificado"}</a>
          </dd>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-w-0 items-start gap-3 border-b border-border/60 py-2.5 last:border-b-0">
      <span className="mt-0.5 text-muted-foreground" aria-hidden="true">{icon}</span>
      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-3">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-semibold text-foreground">{value ?? "No especificado"}</dd>
      </div>
    </div>
  )
}

export default function AccommodationDetailsList({
  accommodation,
  organizationId,
}: {
  accommodation: Accommodation | null | undefined
  organizationId: string
}) {
  return (
    <section aria-labelledby={`accommodation-${organizationId}`} className="rounded-xl border border-border/70 p-4">
      <h3 id={`accommodation-${organizationId}`} className="mb-2 flex items-center gap-2 font-semibold">
        <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Building2Icon className="size-4" aria-hidden="true" />
        </span>
        Información general
      </h3>
      {accommodation === undefined ? (
        <p className="py-3 text-sm text-muted-foreground">Cargando información…</p>
      ) : accommodation === null ? (
        <p role="alert" className="py-3 text-sm text-destructive">
          No se pudo cargar la información del alojamiento.
        </p>
      ) : (
        <dl className="grid gap-x-6 sm:grid-cols-2">
          <AccommodationInfoRow
            icon={<Building2Icon className="size-4" />}
            label="Tipo"
            value={accommodationTypeLabels[accommodation.type] ?? accommodation.type}
          />
          <AccommodationInfoRow
            icon={<CheckCircle2Icon className="size-4" />}
            label="Estado"
            value={accommodation.isActive ? "Activo" : "Inactivo"}
          />
          <AccommodationInfoRow
            icon={<UsersIcon className="size-4" />}
            label="Capacidad"
            value={accommodation.capacity}
          />
          <AccommodationInfoRow
            icon={<BedDoubleIcon className="size-4" />}
            label="Habitaciones"
            value={accommodation.totalRooms}
          />
          <AccommodationInfoRow
            icon={<BedDoubleIcon className="size-4" />}
            label="Camas"
            value={accommodation.totalBeds}
          />
          <AccommodationInfoRow
            icon={<MapPinIcon className="size-4" />}
            label="Localidad"
            value={accommodation.locality}
          />
          <AccommodationInfoRow
            link={accommodation.addressMap ? accommodation.addressMap : ``}
            isLink={true}
            icon={<MapPinIcon className="size-4" />}
            label="Dirección"
            value={accommodation.address}
          />
          <AccommodationInfoRow
            icon={<PhoneIcon className="size-4" />}
            label="Teléfono"
            value={accommodation.phoneOne}
            link={`tel:${accommodation.phoneOne}`}
            isLink={Boolean(accommodation.phoneOne)}
          />
          <AccommodationInfoRow
            icon={<MailIcon className="size-4" />}
            label="Correo"
            value={accommodation.email}
            link={`mailto:${accommodation.email}`}
            isLink={Boolean(accommodation.email)}
          />
          <AccommodationInfoRow
            icon={<GlobeIcon className="size-4" />}
            label="Web"
            value={accommodation.website}
            link={accommodation.website ? accommodation.website : ``}
            isLink={Boolean(accommodation.website)}
          />
        </dl>
      )}
    </section>
  )
}
