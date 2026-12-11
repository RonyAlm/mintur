import {
  Building2Icon,
  CalendarDaysIcon,
  ChartNoAxesColumnIncreasingIcon,
  Globe2Icon,
  Users2Icon,
  type LucideIcon,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { StatCardData, StatCardIcon } from "../types/dashboard.types"

const ICONS: Record<StatCardIcon, LucideIcon> = {
  users: Users2Icon,
  calendar: CalendarDaysIcon,
  globe: Globe2Icon,
  building: Building2Icon,
  chart: ChartNoAxesColumnIncreasingIcon,
}

export default function StatCard({ label, value, description, icon }: StatCardData) {
  const Icon = icon ? ICONS[icon] : undefined

  return (
    <Card className="flex-1">
      <CardHeader className="flex flex-row gap-4 items-center">
        {Icon && (
          <span
            className="flex p-3 rounded-full
             bg-blue-100 dark:bg-blue-200/10"
            aria-hidden="true">
            <Icon className="text-blue-400 size-4" />
          </span>
        )}
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col px-6">
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
          {value}
        </p>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}
