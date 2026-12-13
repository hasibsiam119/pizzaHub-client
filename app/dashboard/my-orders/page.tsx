"use client"

import { useEffect, useState, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Ban,
  CalendarDays,
  CircleAlert,
  Clock3,
  Eye,
  Loader2,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Store,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { getTokenFromClient } from "@/lib/getTokenFromClient"
import { cn } from "@/lib/utils"
import { getVendorName } from "@/lib/vendor"
import EmptyPanel from "@/components/dashboard/empty-panel"
import PremiumBadge from "@/components/shared/premium-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  deliveryDate: string
  deliveryAddress: string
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
      "bg-sky-500/10 text-sky-700 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300",
  },
  confirmed: {
    label: "Confirmed",
    className:
      "bg-sky-500/10 text-sky-700 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300",
  },
  delivered: {
    label: "Delivered",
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

export default function MyOrdersPage() {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    let cancelled = false

    const loadOrders = async () => {
      setLoading(true)
      setError("")

      try {
        const token = await getTokenFromClient()

        if (!token) {
          throw new Error("Please sign in again to view your orders.")
        }

        const response = await fetch(`${API_URL}/orders`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        const data = await readJson(response)

        if (!response.ok) {
          throw new Error(getMessage(data, "Failed to load your orders."))
        }

        if (cancelled) return

        setOrders(Array.isArray(data) ? (data as Order[]) : [])
      } catch (loadError) {
        if (cancelled) return

        setOrders([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load your orders."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadOrders()

    return () => {
      cancelled = true
    }
  }, [userId, reloadKey])

  const handleCancelOrder = async (order: Order) => {
    setCancellingId(order._id)

    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again to cancel this order.")
        return false
      }

      const response = await fetch(`${API_URL}/orders/${order._id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await readJson(response)

      if (!response.ok) {
        toast.error(getMessage(data, "This order cannot be cancelled."))
        return false
      }

      setOrders((current) =>
        current.map((entry) =>
          entry._id === order._id ? { ...entry, status: "cancelled" } : entry
        )
      )
      toast.success("Order cancelled.")
      return true
    } catch {
      toast.error("Something went wrong. Please try again.")
      return false
    } finally {
      setCancellingId(null)
    }
  }

  if (isPending) {
    return <OrdersSkeleton />
  }

  if (!session?.user) {
    return null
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
            We could not load your orders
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
        icon={ShoppingBag}
        title="No orders yet"
        description="Your PizzaHub orders will appear here after your first checkout."
        action={
          <Button
            nativeButton={false}
            render={<Link href="/menu" />}
            className="rounded-full bg-[#e8452c] px-5 font-semibold text-white hover:bg-[#d13a23]"
          >
            Browse Menu
            <ArrowRight className="size-4" />
          </Button>
        }
      />
    )
  }

  const selectedOrder = orders.find((order) => order._id === detailId) ?? null

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        You have{" "}
        <span className="font-semibold text-foreground">{orders.length}</span>{" "}
        {orders.length === 1 ? "order" : "orders"}.
      </p>

      <div className="grid gap-4">
        {orders.map((order) => (
          <OrderCard
            key={order._id}
            order={order}
            cancelling={cancellingId === order._id}
            onView={() => setDetailId(order._id)}
            onCancel={() => handleCancelOrder(order)}
          />
        ))}
      </div>

      {selectedOrder && (
        <OrderDetailsDialog
          key={selectedOrder._id}
          order={selectedOrder}
          cancelling={cancellingId === selectedOrder._id}
          onCancel={() => handleCancelOrder(selectedOrder)}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  )
}

function OrderCard({
  order,
  cancelling,
  onView,
  onCancel,
}: {
  order: Order
  cancelling: boolean
  onView: () => void
  onCancel: () => Promise<boolean>
}) {
  const status = getStatusMeta(order.status)
  const canCancel = order.status?.toLowerCase() === "pending"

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
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <Store className="size-3.5 shrink-0 text-[#e8452c] dark:text-orange-400" />
                <span className="truncate">
                  {getVendorName(order, order.vendorName)}
                </span>
                {order.vendorPremium && <PremiumBadge />}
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

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onView}
              className="rounded-full"
            >
              <Eye className="size-3.5" />
              View details
            </Button>

            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href={`/menu/${order.menuId}`} />}
              className="rounded-full"
            >
              View item
              <ArrowRight className="size-3.5" />
            </Button>

            {canCancel && (
              <CancelOrderButton
                onCancel={onCancel}
                disabled={cancelling}
                className="ml-auto"
              />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function OrderDetailsDialog({
  order,
  cancelling,
  onCancel,
  onClose,
}: {
  order: Order
  cancelling: boolean
  onCancel: () => Promise<boolean>
  onClose: () => void
}) {
  const status = getStatusMeta(order.status)
  const canCancel = order.status?.toLowerCase() === "pending"

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Order details</DialogTitle>
          <DialogDescription>
            Full details for this order. Pending orders can be cancelled.
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
          {order.itemImage ? (
            <Image
              src={order.itemImage}
              alt={order.itemName}
              fill
              unoptimized
              sizes="(min-width: 640px) 28rem, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ShoppingBag className="size-8" />
            </div>
          )}
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold">
              {order.itemName}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <Store className="size-3.5 shrink-0 text-[#e8452c] dark:text-orange-400" />
              <span className="truncate">
                {getVendorName(order, order.vendorName)}
              </span>
              {order.vendorPremium && <PremiumBadge />}
            </p>
          </div>
          <span className="shrink-0 text-lg font-semibold text-[#e8452c] dark:text-orange-400">
            ৳{order.price}
          </span>
        </div>

        <dl className="space-y-4 rounded-2xl bg-[#fdf7ee] p-4 ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
          <InfoRow icon={Store} label="Vendor">
            <span className="flex flex-wrap items-center gap-2 font-medium">
              {getVendorName(order, order.vendorName)}
              {order.vendorPremium && <PremiumBadge />}
            </span>
          </InfoRow>

          <InfoRow icon={CalendarDays} label="Delivery date">
            <span className="font-medium">
              {formatDate(order.deliveryDate)}
            </span>
          </InfoRow>

          <InfoRow icon={MapPin} label="Delivery address">
            <span className="font-medium break-words">
              {order.deliveryAddress}
            </span>
          </InfoRow>

          <InfoRow icon={Clock3} label="Order status">
            <Badge
              variant="outline"
              className={cn("mt-0.5 capitalize", status.className)}
            >
              {status.label}
            </Badge>
          </InfoRow>

          <InfoRow icon={CalendarDays} label="Request date">
            <span className="font-medium">
              {formatDate(order.requestDate, true)}
            </span>
          </InfoRow>
        </dl>

        {canCancel ? (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3">
            <p className="text-sm font-medium">Need to cancel this order?</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Cancelling is only possible while the order is pending.
            </p>
            <div className="mt-3">
              <CancelOrderButton onCancel={onCancel} disabled={cancelling} />
            </div>
          </div>
        ) : (
          <p className="rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
            {order.status?.toLowerCase() === "cancelled"
              ? "This order has been cancelled."
              : `This order can no longer be cancelled because it is already ${status.label.toLowerCase()}.`}
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-full"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function CancelOrderButton({
  onCancel,
  disabled,
  className,
}: {
  onCancel: () => Promise<boolean>
  disabled?: boolean
  className?: string
}) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={disabled}
        onClick={() => setConfirming(true)}
        className={cn(
          "rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive",
          className
        )}
      >
        <Ban className="size-3.5" />
        Cancel order
      </Button>
    )
  }

  return (
    <div
      role="group"
      aria-label="Confirm cancelling this order"
      className={cn(
        "flex items-center gap-1.5 rounded-full bg-destructive/5 px-2 py-1",
        className
      )}
    >
      <span className="text-xs font-medium text-destructive">Cancel?</span>
      <Button
        type="button"
        variant="destructive"
        size="xs"
        disabled={busy || disabled}
        onClick={async () => {
          setBusy(true)
          const cancelled = await onCancel()
          setBusy(false)
          if (cancelled) setConfirming(false)
        }}
      >
        {busy ? <Loader2 className="size-3 animate-spin" /> : null}
        Yes
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        disabled={busy || disabled}
        onClick={() => setConfirming(false)}
      >
        No
      </Button>
    </div>
  )
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[#e8452c] ring-1 ring-black/5 dark:bg-[#211a16] dark:text-orange-400 dark:ring-white/10">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm">{children}</dd>
      </div>
    </div>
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
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
