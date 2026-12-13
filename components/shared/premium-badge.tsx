import { Crown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

type PremiumBadgeProps = {
  label?: string
  className?: string
}

export default function PremiumBadge({
  label = "Pro",
  className,
}: PremiumBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
        className
      )}
    >
      <Crown className="size-3" />
      {label}
    </Badge>
  )
}
