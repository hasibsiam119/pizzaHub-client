import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type StatCardProps = {
  icon: LucideIcon
  title: string
  value: number | string
  premium?: boolean
}

export default function StatCard({
  icon: Icon,
  title,
  value,
  premium = false,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "rounded-2xl py-0 shadow-sm ring-1",
        premium
          ? "bg-linear-to-br from-amber-50 via-amber-100/60 to-amber-50 ring-amber-400/60 dark:bg-[#211a16] dark:from-amber-500/15 dark:via-[#211a16] dark:to-amber-500/5 dark:ring-amber-400/30"
          : "bg-white ring-black/5 dark:bg-[#211a16] dark:ring-white/10"
      )}
    >
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <p className="text-3xl font-semibold tracking-tight">{value}</p>
            {premium && (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30">
                Active
              </span>
            )}
          </div>
        </div>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl",
            premium
              ? "bg-amber-400/20 text-amber-600 ring-1 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30"
              : "bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400"
          )}
        >
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  )
}
