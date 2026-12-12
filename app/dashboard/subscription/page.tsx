import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Crown,
  ShieldCheck,
  Store,
} from "lucide-react"

import { getSession } from "@/lib/core/server"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const freeFeatures = [
  "Max 3 active menu items",
  "Basic vendor dashboard",
  "Order management",
]

const premiumFeatures = [
  "Unlimited active menu items",
  "Premium vendor badge",
  "Featured menu placement",
  "All Free features",
]

export default async function SubscriptionPage() {
  const session = await getSession({ disableCookieCache: true })
  const isPremium = Boolean(
    (session?.user as { premium?: boolean } | undefined)?.premium
  )

  return (
    <div className="space-y-5">
      {isPremium ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-600/20 bg-emerald-500/10 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-400/20">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
              <BadgeCheck className="size-5" />
            </span>
            <div>
              <p className="font-semibold">You&apos;re on the Premium plan</p>
              <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                Unlimited menu items and all premium benefits are active on your
                account.
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="w-fit bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400"
          >
            Active
          </Badge>
        </div>
      ) : (
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The Free plan includes up to 3 active menu items. Upgrade to Premium
          to list your full menu without limits.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="h-full rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <CardContent className="flex h-full flex-col p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Store className="size-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold">Free</h2>
                <p className="text-xs text-muted-foreground">
                  For getting started
                </p>
              </div>
            </div>

            <FeatureList features={freeFeatures} />

            <p className="mt-auto border-t pt-4 text-xs text-muted-foreground">
              {isPremium
                ? "Included with your Premium plan."
                : "Included with every vendor account."}
            </p>
          </CardContent>
        </Card>

        <Card className="h-full rounded-2xl border-[#e8452c]/30 bg-[#e8452c]/5 py-0 shadow-sm ring-1 ring-[#e8452c]/20 dark:bg-[#e8452c]/10 dark:ring-orange-400/20">
          <CardContent className="flex h-full flex-col p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
                  <Crown className="size-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold">Premium</h2>
                  <p className="text-xs text-muted-foreground">
                    For a full menu
                  </p>
                </div>
              </div>
              {isPremium ? (
                <Badge
                  variant="secondary"
                  className="bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400"
                >
                  <BadgeCheck className="size-3.5" />
                  Current plan
                </Badge>
              ) : (
                <Badge
                  variant="secondary"
                  className="bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400"
                >
                  Recommended
                </Badge>
              )}
            </div>

            <FeatureList features={premiumFeatures} highlight />

            <div className="mt-auto pt-6">
              {isPremium ? (
                <div className="flex items-center justify-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:border-emerald-400/20 dark:text-emerald-400">
                  <Check className="size-4" />
                  Premium is active
                </div>
              ) : (
                <Button
                  nativeButton={false}
                  render={<Link href="/checkout" />}
                  className="w-full rounded-full bg-[#e8452c] font-semibold text-white hover:bg-[#d13a23]"
                >
                  Upgrade to Premium
                  <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" />
        Secure payments powered by Stripe.
      </p>
    </div>
  )
}

function FeatureList({
  features,
  highlight,
}: {
  features: string[]
  highlight?: boolean
}) {
  return (
    <ul className="mt-5 space-y-3 text-sm">
      {features.map((feature) => (
        <li key={feature} className="flex items-start gap-2.5">
          <Check
            className={cn(
              "mt-0.5 size-4 shrink-0",
              highlight
                ? "text-[#e8452c] dark:text-orange-400"
                : "text-muted-foreground"
            )}
          />
          {feature}
        </li>
      ))}
    </ul>
  )
}
