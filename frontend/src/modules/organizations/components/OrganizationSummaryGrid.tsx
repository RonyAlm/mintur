import {
  Building2Icon,
  UsersIcon,
} from "lucide-react"

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number | string
}) {
  return (
    <article
      aria-label={`${value} ${label}`}
      className="flex min-w-0 items-center gap-4 rounded-2xl border bg-card/90 p-4 md:p-5"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-semibold leading-none tracking-tight">{value}</p>
        <p className="mt-1 truncate text-sm text-muted-foreground">{label}</p>
      </div>
    </article>
  )
}

export default function OrganizationSummaryGrid({
  organizationCount,
  memberCount,
  administratorCount,
  operatorCount,
}: {
  organizationCount: number
  memberCount: number
  administratorCount: number
  operatorCount: number
}) {
  const statistics = [
    { label: "Organizaciones", value: organizationCount, icon: <Building2Icon className="size-6" aria-hidden="true" /> },
    { label: "Miembros", value: memberCount, icon: <UsersIcon className="size-6" aria-hidden="true" /> },
    { label: "Administrador", value: administratorCount, icon: <UsersIcon className="size-6" aria-hidden="true" /> },
    { label: "Operador", value: operatorCount, icon: <UsersIcon className="size-6" aria-hidden="true" /> },
  ]

  return (
    <section aria-label="Resumen de organizaciones"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {statistics.map((stat) => <StatCard key={stat.label} {...stat} />)}
    </section>
  )
}
