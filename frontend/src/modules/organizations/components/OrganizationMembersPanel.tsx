import { UsersIcon } from "lucide-react"
import type { OrganizationMember } from "../api/organizations.api"
import { roleLabels } from "../constants/organization-labels"

export default function OrganizationMembersPanel({
  members,
  organizationName,
}: {
  members: OrganizationMember[] | null | undefined
  organizationName: string
}) {
  return (
    <section aria-label={`Miembros de ${organizationName}`}
      className="rounded-xl border p-4">
      <h3 className="mb-3 flex items-center gap-2 font-semibold">
        <UsersIcon className="size-4" aria-hidden="true" />
        Miembros ({members?.length ?? 0})
      </h3>
      {members === undefined ? (
        <p className="text-sm text-muted-foreground">Cargando miembros…</p>
      ) : members === null ? (
        <p role="alert" className="text-sm text-destructive">
          No se pudieron cargar los miembros de esta organización.
        </p>
      ) : members.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay miembros para mostrar.</p>
      ) : (
        <ul className="divide-y divide-border/70">
          {members.map((member) => (
            <li key={member.user.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" aria-hidden="true">
                  {member.user.username.slice(0, 1).toLocaleUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{member.user.username}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.user.email}</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {roleLabels[member.role] ?? member.role}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
