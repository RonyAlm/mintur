import { Building2Icon } from "lucide-react"

export default function OrganizationsEmptyState() {
  return (
    <section className="rounded-2xl border border-dashed bg-card/70 p-8 text-center">
      <Building2Icon className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
      <h2 className="mt-3 font-semibold">Todavía no pertenecés a una organización</h2>
      <p className="mt-1 text-sm text-muted-foreground">Cuando te sumes a una, aparecerá en este espacio.</p>
    </section>
  )
}
