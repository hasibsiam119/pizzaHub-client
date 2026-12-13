"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import {
  CalendarDays,
  Check,
  CircleAlert,
  ClipboardList,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Store,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { getTokenFromClient } from "@/lib/getTokenFromClient"
import { cn } from "@/lib/utils"
import { getVendorName } from "@/lib/vendor"
import EmptyPanel from "@/components/dashboard/empty-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type Order = {
  _id: string
  menuId: string
  itemName: string
  itemImage?: string
  price: number
  vendorName: string
  businessName?: string
  vendorBusinessName?: string
  vendorPremium?: boolean
  userEmail: string
  deliveryDate: string
  deliveryAddress: string
  customerMessage?: string
  message?: string
  status: string
  requestDate: string
}

const statusMeta: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className:
      "bg-amber-500/10 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300",
  },
  accepted: {
    label: "Accepted",
    className:
      "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-400",
  },
  rejected: {
    label: "Rejected",
    className:
      "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/20",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/20",
  },
}

function getStatusMeta(status: string) {
  return (
    statusMeta[status?.toLowerCase()] ?? {
      label: status || "Unknown",
      className: "bg-muted text-muted-foreground",
    }
  )
}

function formatDate(value: string, withTime = false) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
  }).format(date)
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

export default function CustomerOrdersPage() {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id
  const role = (session?.user as { role?: string } | null)?.role

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    if (!userId || role !== "vendor") return

    let cancelled = false

    const loadOrders = async () => {
      setLoading(true)
      setError("")

      try {
        const token = await getTokenFromClient()

        if (!token) {
          throw new Error("Please sign in again to view customer orders.")
        }

        const response = await fetch(`${API_URL}/vendor/orders`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        const data = await readJson(response)

        if (!response.ok) {
          throw new Error(getMessage(data, "Failed to load customer orders."))
        }

        if (cancelled) return

        setOrders(Array.isArray(data) ? (data as Order[]) : [])
      } catch (loadError) {
        if (cancelled) return

        setOrders([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load customer orders."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadOrders()

    return () => {
      cancelled = true
    }
  }, [userId, role, reloadKey])

  const handleUpdate = async (
    order: Order,
    status: "accepted" | "rejected"
  ) => {
    setUpdatingId(order._id)

    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again.")
        return
      }

      const response = await fetch(`${API_URL}/vendor/orders/${order._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })
      const data = await readJson(response)

      if (!response.ok) {
        toast.error(getMessage(data, "This order cannot be updated."))
        return
      }

      setOrders((current) =>
        current.map((entry) =>
          entry._id === order._id ? { ...entry, status } : entry
        )
      )
      toast.success(`Order ${status}.`)
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setUpdatingId(null)
    }
  }

  if (isPending) {
    return <OrdersSkeleton />
  }

  if (!session?.user) {
    return null
  }

  if (role && role !== "vendor") {
    return (
      <EmptyPanel
        icon={ShieldAlert}
        title="Vendor access only"
        description="This section is only available to vendor accounts."
      />
    )
  }

  if (loading) {
    return <OrdersSkeleton />
  }

  if (error) {
    return (
      <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">
            We could not load customer orders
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

  if (orders.length === 0) {
    return (
      <EmptyPanel
        icon={ClipboardList}
        title="No customer orders yet"
        description="Incoming orders will appear here as customers order from your menu."
      />
    )
  }

  const pendingCount = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{orders.length}</span>{" "}
        {orders.length === 1 ? "order" : "orders"} total ·{" "}
        <span className="font-semibold text-foreground">{pendingCount}</span>{" "}
        pending
      </p>

      <div className="grid gap-4">
        {orders.map((order) => (
          <OrderCard
            key={order._id}
            order={order}
            updating={updatingId === order._id}
            onUpdate={(status) => handleUpdate(order, status)}
          />
        ))}
      </div>
    </div>
  )
}

function OrderCard({
  order,
  updating,
  onUpdate,
}: {
  order: Order
  updating: boolean
  onUpdate: (status: "accepted" | "rejected") => void
}) {
  const status = getStatusMeta(order.status)
  const isPending = order.status?.toLowerCase() === "pending"
  const customerMessage = order.customerMessage || order.message

  return (
    <Card className="gap-0 rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-24 sm:w-32">
          {order.itemImage ? (
            <Image
              src={order.itemImage}
              alt={order.itemName}
              fill
              unoptimized
              sizes="128px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ShoppingBag className="size-7" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold">
                {order.itemName}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Store className="size-3.5 shrink-0 text-[#e8452c] dark:text-orange-400" />
                <span className="truncate">
                  {getVendorName(order, order.vendorName)}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn("capitalize", status.className)}
              >
                {status.label}
              </Badge>
              <span className="text-base font-semibold text-[#e8452c] dark:text-orange-400">
                ৳{order.price}
              </span>
            </div>
          </div>

          <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <p className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
              <span className="break-all">
                Customer:{" "}
                <span className="font-medium text-foreground">
                  {order.userEmail || "Unknown customer"}
                </span>
              </span>
            </p>

            <p className="flex items-start gap-2">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
              <span>
                Delivery:{" "}
                <span className="font-medium text-foreground">
                  {formatDate(order.deliveryDate)}
                </span>
              </span>
            </p>

            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
              <span className="break-words">{order.deliveryAddress}</span>
            </p>

            <p className="flex items-start gap-2">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
              <span>Requested: {formatDate(order.requestDate, true)}</span>
            </p>
          </div>

          <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#fdf7ee] p-3 text-sm text-muted-foreground ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
            <MessageSquare className="mt-0.5 size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
            <span>
              {customerMessage || (
                <span className="italic">No customer message.</span>
              )}
            </span>
          </p>

          {isPending && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
              <Button
                type="button"
                size="sm"
                disabled={updating}
                onClick={() => onUpdate("accepted")}
                className="rounded-full bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
              >
                {updating ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Check className="size-3.5" />
                )}
                Accept
              </Button>

              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={updating}
                onClick={() => onUpdate("rejected")}
                className="rounded-full font-semibold"
              >
                <X className="size-3.5" />
                Reject
              </Button>

              <span className="ml-auto text-xs text-muted-foreground">
                This can only be done once.
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function OrdersSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card
          key={index}
          className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10"
        >
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row">
            <Skeleton className="h-28 w-full shrink-0 rounded-xl sm:h-24 sm:w-32" />
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
