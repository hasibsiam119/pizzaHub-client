import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import type Stripe from "stripe"
import { ArrowRight, CircleAlert, CircleCheck, Clock3 } from "lucide-react"

import { checkoutVerify } from "@/lib/payment"
import { stripe } from "@/lib/stripe"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Payment received — PizzaHub",
  description: "Your PizzaHub Premium plan payment was received.",
}

type SuccessPageProps = {
  searchParams: Promise<{ session_id?: string }>
}

type MessageType = "missing" | "invalid" | "incomplete" | "pending"

const messages: Record<
  MessageType,
  { title: string; description: string; icon: typeof Clock3; iconClass: string }
> = {
  missing: {
    title: "We could not find that payment",
    description:
      "This page needs a valid Stripe checkout session. If you just paid, open the link from your receipt or check your subscription page.",
    icon: CircleAlert,
    iconClass: "bg-destructive/10 text-destructive",
  },
  invalid: {
    title: "That payment link is not valid",
    description:
      "We could not load this checkout session. It may have expired or already been used. You can try the upgrade again from your subscription page.",
    icon: CircleAlert,
    iconClass: "bg-destructive/10 text-destructive",
  },
  incomplete: {
    title: "Your payment was not completed",
    description:
      "No charge was confirmed for this checkout, so your plan has not changed. You can try the upgrade again whenever you are ready.",
    icon: Clock3,
    iconClass:
      "bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  },
  pending: {
    title: "Payment received, confirmation pending",
    description:
      "Stripe has your payment, but we could not confirm it just yet. Premium activates automatically once the payment is verified — refresh this page in a moment.",
    icon: Clock3,
    iconClass:
      "bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  },
}

function formatAmount(amount?: number | null, currency?: string | null) {
  if (typeof amount !== "number") return null

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency ?? "usd").toUpperCase(),
    }).format(amount / 100)
  } catch {
    return `${amount / 100} ${currency ?? ""}`.trim()
  }
}

export default async function Success({ searchParams }: SuccessPageProps) {
  const { session_id } = await searchParams

  if (!session_id) {
    return <PaymentMessage type="missing" />
  }

  let session: Stripe.Checkout.Session

  try {
    session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["payment_intent"],
    })
  } catch {
    return <PaymentMessage type="invalid" />
  }

  if (session.status === "open") {
    redirect("/checkout")
  }

  if (session.status !== "complete" || session.payment_status !== "paid") {
    return <PaymentMessage type="incomplete" />
  }

  // Ask the API to confirm the payment and activate Premium. Stripe webhooks
  // remain the source of truth, so a failed call should not block this page.
  try {
    await checkoutVerify(session_id)
  } catch {
    return <PaymentMessage type="pending" />
  }

  const email = session.customer_details?.email ?? session.customer_email ?? null
  const amount = formatAmount(session.amount_total, session.currency)

  return (
    <main className="bg-[#fdf7ee] px-4 py-16 sm:py-24 dark:bg-[#14100e]">
      <div className="mx-auto max-w-lg">
        <Card className="items-center gap-0 rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <span className="flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
            <CircleCheck className="size-7" />
          </span>

          <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-emerald-600 uppercase dark:text-emerald-400">
            Payment successful
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome to Premium.
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Thanks for upgrading PizzaHub. Your vendor account now has unlimited
            menu items and premium placement.
          </p>

          <dl className="mt-6 w-full space-y-3 rounded-xl bg-[#fdf7ee] p-4 text-left text-sm ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="font-medium">Premium</dd>
            </div>
            {amount && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Amount paid</dt>
                <dd className="font-medium">{amount}</dd>
              </div>
            )}
            {email && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Receipt email</dt>
                <dd className="max-w-[60%] truncate font-medium">{email}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                Paid
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Premium unlocks on your account as soon as Stripe confirms the
            payment, usually within a few seconds.
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              nativeButton={false}
              render={<Link href="/dashboard" />}
              className="rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
            >
              Go to dashboard
              <ArrowRight className="size-4" />
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/dashboard/subscription" />}
              className="rounded-full px-6"
            >
              View subscription
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}

function PaymentMessage({ type }: { type: MessageType }) {
  const { title, description, icon: Icon, iconClass } = messages[type]

  return (
    <main className="bg-[#fdf7ee] px-4 py-16 sm:py-24 dark:bg-[#14100e]">
      <div className="mx-auto max-w-lg">
        <Card className="items-center gap-0 rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <span
            className={`flex size-14 items-center justify-center rounded-full ${iconClass}`}
          >
            <Icon className="size-7" />
          </span>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/subscription" />}
              className="rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
            >
              Back to subscription
              <ArrowRight className="size-4" />
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/menu" />}
              className="rounded-full px-6"
            >
              Browse menu
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}
