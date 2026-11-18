import { ArrowRightIcon, ChartNoAxesColumnIncreasingIcon } from "lucide-react"
import { Link } from "react-router"

export default function OrganizationStatisticsCta({
  accommodationId,
  organizationName,
}: {
  accommodationId: string
  organizationName: string
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border/70 bg-gradient-to-r from-emerald-50/80 to-card p-4 sm:flex-row sm:items-center sm:justify-between dark:from-emerald-950/40">
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
          <ChartNoAxesColumnIncreasingIcon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-semibold">Estadísticas del alojamiento</h3>
          <p className="text-xs text-muted-foreground">Registrá cargas, consultá registros y generá reportes.</p>
        </div>
      </div>
      <Link
        to={`/estadisticas/reportes?accommodationId=${accommodationId}`}
        aria-label={`Ver estadísticas de ${organizationName}`}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2
         rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
      >
        Ver estadísticas <ArrowRightIcon className="size-4" aria-hidden="true" />
      </Link>
    </section>
  )
}
