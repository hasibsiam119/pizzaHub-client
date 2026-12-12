"use client"

import { useEffect, useState } from "react"
import {
  CircleAlert,
  CreditCard,
  Mail,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  Store,
  Wallet,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { getTokenFromClient } from "@/lib/getTokenFromClient"
import { cn } from "@/lib/utils"
import EmptyPanel from "@/components/dashboard/empty-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type Transaction = {
  _id?: string
  sessionId?: string
  status?: string
  payment_status?: string
  customer_email?: string
  payment_date?: string
  amount?: number
  plan?: string
  vendor?: { name?: string; email?: string } | null
}

const paymentStatusMeta: Record<string, { label: string; className: string }> =
  {
    paid: {
      label: "Paid",
      className:
        "border-transparent bg-emerald-100 text-emerald-800 ring-emerald-300/70 dark:bg-emerald-400/20 dark:text-emerald-200 dark:ring-emerald-400/30",
    },
    unpaid: {
      label: "Unpaid",
      className:
        "border-transparent bg-amber-100 text-amber-800 ring-amber-300/70 dark:bg-amber-400/20 dark:text-amber-200 dark:ring-amber-400/30",
    },
    failed: {
      label: "Failed",
      className:
        "border-transparent bg-red-100 text-red-800 ring-red-300/70 dark:bg-red-400/20 dark:text-red-200 dark:ring-red-400/30",
    },
  }

function getPaymentStatusMeta(status?: string) {
  return (
    paymentStatusMeta[status?.toLowerCase() ?? ""] ?? {
      label: status || "Unknown",
      className: "bg-muted text-muted-foreground",
    }
  )
}

function formatDate(value?: string) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

function formatAmount(amount?: number) {
  if (typeof amount !== "number") return "—"

  return `$${amount.toFixed(2)}`
}

async function readJson(
  response: Response
): Promise<Record<string, unknown> | null> {
  try {
    return (await response.json()) as Record<string, unknown>
  } catch {
    return null
  }
}

function getMessage(
  data: Record<string, unknown> | null,
  fallback: string
): string {
  const message = data?.message ?? data?.msg
  return typeof message === "string" && message.trim() ? message : fallback
}

export default function TransactionsPage() {
  const { data: session, isPending } = authClient.useSession()
  const userRole = (session?.user as { role?: string } | null)?.role

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (userRole !== "admin") return

    let cancelled = false

    const loadTransactions = async () => {
      setLoading(true)
      setError("")

      try {
        const token = await getTokenFromClient()

        if (!token) {
          throw new Error("Please sign in again to view transactions.")
        }

        const response = await fetch(`${API_URL}/admin/transactions`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        const data = await readJson(response)

        if (!response.ok) {
          throw new Error(getMessage(data, "Failed to load transactions."))
        }

        if (cancelled) return

        setTransactions(Array.isArray(data) ? (data as Transaction[]) : [])
      } catch (loadError) {
        if (cancelled) return

        setTransactions([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load transactions."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadTransactions()

    return () => {
      cancelled = true
    }
  }, [userRole, reloadKey])

  if (isPending) {
    return <TransactionsSkeleton />
  }

  if (!session?.user) {
    return null
  }

  if (userRole !== "admin") {
    return (
      <EmptyPanel
        icon={ShieldAlert}
        title="Admin access only"
        description="Only administrators can view platform payment records."
      />
    )
  }

  if (loading) {
    return <TransactionsSkeleton />
  }

  if (error) {
    return (
      <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">
            We could not load transactions
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {error}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-5 rounded-full"
          >
            <RefreshCw className="size-4" />
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (transactions.length === 0) {
    return (
      <EmptyPanel
        icon={Wallet}
        title="No transactions yet"
        description="Vendor subscription payments will appear here once a premium plan is purchased."
      />
    )
  }

  const totalAmount = transactions.reduce(
    (sum, entry) => sum + (entry.amount ?? 0),
    0
  )

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">
          {transactions.length}
        </span>{" "}
        {transactions.length === 1 ? "transaction" : "transactions"} ·{" "}
        <span className="font-semibold text-foreground">
          {formatAmount(totalAmount)}
        </span>{" "}
        collected
      </p>

      <p className="rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
        Payment records are read-only. Transactions cannot be edited or changed
        from this page.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {transactions.map((transaction, index) => (
          <TransactionCard
            key={transaction._id ?? transaction.sessionId ?? index}
            transaction={transaction}
          />
        ))}
      </div>
    </div>
  )
}

function TransactionCard({ transaction }: { transaction: Transaction }) {
  const paymentStatus = getPaymentStatusMeta(transaction.payment_status)

  return (
    <Card className="gap-0 rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold">
              {transaction.vendor?.name || "Unknown vendor"}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="size-3.5 shrink-0 text-[#e8452c] dark:text-orange-400" />
              <span className="truncate">
                {transaction.vendor?.email ||
                  transaction.customer_email ||
                  "No email available"}
              </span>
            </p>
          </div>

          <span className="shrink-0 text-base font-semibold text-[#e8452c] dark:text-orange-400">
            {formatAmount(transaction.amount)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="bg-muted text-muted-foreground">
            <Store className="size-3" />
            {transaction.plan || "No plan"}
          </Badge>
          <Badge variant="outline" className={paymentStatus.className}>
            {paymentStatus.label}
          </Badge>
        </div>

        <dl className="mt-4 space-y-2 border-t pt-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <CreditCard className="size-4" />
              Plan
            </dt>
            <dd className="font-medium">{transaction.plan || "—"}</dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Wallet className="size-4" />
              Amount
            </dt>
            <dd className="font-medium">{formatAmount(transaction.amount)}</dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <ReceiptText className="size-4" />
              Payment status
            </dt>
            <dd className="flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  transaction.payment_status?.toLowerCase() === "paid"
                    ? "bg-emerald-500"
                    : "bg-muted-foreground"
                )}
              />
              {paymentStatus.label}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Transaction date</dt>
            <dd className="font-medium">
              {formatDate(transaction.payment_date)}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}

function TransactionsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card
          key={index}
          className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10"
        >
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-5 w-32" />
            <div className="space-y-2 border-t pt-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
