import type { Metadata } from "next"
import Link from "next/link"
import type Stripe from "stripe"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Info,
  LockKeyhole,
  ShieldCheck,
  Store,
  UtensilsCrossed,
} from "lucide-react"

import { getSession } from "@/lib/core/server"
import { CHECKOUT_PRICE_ID, stripe } from "@/lib/stripe"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Upgrade to Premium — PizzaHub",
  description:
    "Pay for the PizzaHub Premium vendor plan and remove the 3-item limit on your menu.",
}

type CheckoutPageProps = {
  searchParams: Promise<{ canceled?: string }>
}

const premiumBenefits = [
  {
    icon: UtensilsCrossed,
    title: "Unlimited active menu items",
    description:
      "Publish as many pizzas as you need. The 3-item limit on the Free plan no longer applies.",
  },
  {
    icon: Store,
    title: "Keep your current menu",
    description:
      "Everything already on your menu stays live while your plan is upgraded.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Stripe payment",
    description:
      "Card details are entered on Stripe and are never stored by PizzaHub.",
  },
]

export default async function CheckoutPage({
  searchParams,
}: CheckoutPageProps) {
  const { canceled } = await searchParams
  const session = await getSession()
  const user = session?.user

  let price: Stripe.Price | null = null

  try {
    price = await stripe.prices.retrieve(CHECKOUT_PRICE_ID)
  } catch {
    // Checkout still works if the summary cannot be loaded; Stripe shows the
    // final plan amount on its hosted page.
    price = null
  }

  const formattedTotal =
    price?.unit_amount != null
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: price.currency.toUpperCase(),
        }).format(price.unit_amount / 100)
      : null

  const billingLabel = price
    ? price.type === "recurring" && price.recurring
      ? price.recurring.interval_count === 1
        ? `Billed every ${price.recurring.interval}`
        : `Billed every ${price.recurring.interval_count} ${price.recurring.interval}s`
      : "One-time payment"
    : "Confirmed on Stripe"

  return (
    <main className="bg-[#fdf7ee] py-8 sm:py-12 dark:bg-[#14100e]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/dashboard/subscription"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-[#e8452c] dark:hover:text-orange-400"
        >
          <ArrowLeft className="size-4" />
          Back to subscription
        </Link>

        <div className="mt-5 max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#e8452c] uppercase dark:text-orange-400">
            Vendor plans
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Upgrade to Premium.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            The Free plan allows up to 3 active menu items. Premium removes that
            limit so your whole menu can stay live.
          </p>
        </div>

        {canceled && (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200"
          >
            <Info className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Plan payment canceled</p>
              <p className="mt-1 text-amber-900/80 dark:text-amber-200/80">
                You have not been charged. Try again whenever you are ready.
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <div className="space-y-6">
            <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
              <CardContent className="p-6 sm:p-8">
                <h2 className="text-lg font-semibold">Plan comparison</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose the limit that fits the size of your menu.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/70 p-5 dark:border-white/10">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold">Free</h3>
                      <span className="text-sm font-medium text-muted-foreground">
                        $0
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      A simple way to get your first listings live.
                    </p>
                    <ul className="mt-4 space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        Maximum 3 active menu items
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#e8452c]/30 bg-[#e8452c]/5 p-5 dark:border-orange-400/30 dark:bg-[#e8452c]/10">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold">Premium</h3>
                      <Badge
                        variant="secondary"
                        className="bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400"
                      >
                        Recommended
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Built for vendors with a full menu to sell.
                    </p>
                    <ul className="mt-4 space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
                        Unlimited active menu items
                      </li>
                    </ul>

                    <p className="mt-4 border-t border-[#e8452c]/15 pt-4 dark:border-orange-400/20">
                      <span className="text-lg font-semibold text-[#e8452c] dark:text-orange-400">
                        {formattedTotal ?? "See Stripe"}
                      </span>
                      {formattedTotal && (
                        <span className="ml-1 text-xs font-medium text-muted-foreground">
                          {price?.currency.toUpperCase()}
                        </span>
                      )}
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {billingLabel}
                      </span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
              <CardContent className="p-6 sm:p-8">
                <h2 className="text-lg font-semibold">What Premium changes</h2>
                <ul className="mt-5 space-y-5">
                  {premiumBenefits.map((benefit) => {
                    const Icon = benefit.icon

                    return (
                      <li key={benefit.title} className="flex gap-4">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fdf7ee] text-[#e8452c] ring-1 ring-black/5 dark:bg-[#14100e] dark:text-orange-400 dark:ring-white/10">
                          <Icon className="size-5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold">
                            {benefit.title}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {benefit.description}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
                    <CreditCard className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold">Premium plan</h2>
                    <p className="text-xs text-muted-foreground">
                      Vendor plan payment
                    </p>
                  </div>
                </div>

                <dl className="mt-6 space-y-3 border-t pt-5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Plan</dt>
                    <dd className="font-medium">Premium</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Menu items</dt>
                    <dd className="font-medium">Unlimited</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Billing</dt>
                    <dd className="font-medium">{billingLabel}</dd>
                  </div>
                </dl>

                <div className="mt-5 flex items-end justify-between gap-4 border-t pt-5">
                  <p className="text-sm text-muted-foreground">Total due</p>
                  <p className="text-2xl font-semibold tracking-tight">
                    {formattedTotal ?? "See Stripe"}
                    {formattedTotal && (
                      <span className="ml-1 align-middle text-xs font-medium text-muted-foreground">
                        {price?.currency.toUpperCase()}
                      </span>
                    )}
                  </p>
                </div>

                {user && (
                  <div className="mt-5 rounded-xl bg-[#fdf7ee] p-4 ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
                    <p className="text-[0.65rem] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
                      Paying as
                    </p>
                    <p className="mt-1 truncate text-sm font-medium">
                      {user.email}
                    </p>
                  </div>
                )}

                {!user && (
                  <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-300/60 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/30">
                    You will be asked to sign in before payment is taken.
                  </p>
                )}

                <form
                  action="/api/checkout_sessions"
                  method="POST"
                  className="mt-5"
                >
                  <Button
                    type="submit"
                    size="lg"
                    className="h-12 w-full rounded-full bg-[#e8452c] text-base font-semibold text-white shadow-sm shadow-orange-900/20 hover:bg-[#d13a23]"
                  >
                    Continue to secure payment
                    <ArrowRight className="size-4" />
                  </Button>
                </form>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                  <LockKeyhole className="size-3.5 shrink-0" />
                  Card details are entered on Stripe.
                </p>

                <div className="mt-6 space-y-3 border-t pt-5 text-xs leading-relaxed text-muted-foreground">
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
                    Payments are encrypted and processed by Stripe.
                  </p>
                  <p className="flex items-start gap-2">
                    <LockKeyhole className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
                    PizzaHub never stores your card details.
                  </p>
                </div>
              </CardContent>
            </Card>

            <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <LockKeyhole className="size-3.5" />
              Secure checkout powered by Stripe
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}
