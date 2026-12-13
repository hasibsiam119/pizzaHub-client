"use client"

import { useState, type ReactNode } from "react"
import Image from "next/image"
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  MapPin,
  Pizza,
  ShieldCheck,
  ShoppingBag,
  Store,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { getTokenFromClient } from "@/lib/getTokenFromClient"
import { cn } from "@/lib/utils"
import { getVendorName } from "@/lib/vendor"
import PremiumBadge from "@/components/shared/premium-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type OrderItem = {
  _id: string
  name: string
  price: number
  category?: string
  image?: string
  images?: string[]
  location: string
  vendorName: string
  businessName?: string
  vendorBusinessName?: string
  vendorPremium?: boolean
}

type OrderRecord = {
  _id?: string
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

type FormErrors = {
  deliveryDate?: string
  deliveryAddress?: string
}

type OrderDialogProps = {
  item: OrderItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

const statusMeta: Record<
  string,
  { label: string; className: string; note: string }
> = {
  pending: {
    label: "Pending",
    className:
      "bg-amber-500/10 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300",
    note: "The vendor has received your order and will confirm it shortly.",
  },
  confirmed: {
    label: "Confirmed",
    className:
      "bg-sky-500/10 text-sky-700 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300",
    note: "The vendor confirmed your order and will start preparing it.",
  },
  delivered: {
    label: "Delivered",
    className:
      "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-400",
    note: "This order has been delivered. Enjoy your pizza!",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/20",
    note: "This order was cancelled.",
  },
}

function getTodayInputValue() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function toDeliveryTimestamp(value: string) {
  // Midday keeps the selected calendar day stable across timezones.
  return new Date(`${value}T12:00:00`).toISOString()
}

function formatDate(value: string, withTime = false) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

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

async function loadCreatedOrder(
  orderId: string,
  token: string
): Promise<OrderRecord | null> {
  try {
    const response = await fetch(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })

    if (!response.ok) return null

    const data = await response.json()

    if (!Array.isArray(data)) return null

    return (
      (data as OrderRecord[]).find((order) => order._id === orderId) ?? null
    )
  } catch {
    return null
  }
}

export default function OrderDialog({
  item,
  open,
  onOpenChange,
}: OrderDialogProps) {
  const image = item.images?.[0] ?? item.image ?? ""
  const today = getTodayInputValue()

  const [deliveryDate, setDeliveryDate] = useState("")
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [message, setMessage] = useState("")
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [order, setOrder] = useState<OrderRecord | null>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isSubmitting) return
    onOpenChange(nextOpen)
  }

  const validate = () => {
    const nextErrors: FormErrors = {}
    const date = deliveryDate ? new Date(`${deliveryDate}T12:00:00`) : null

    if (!deliveryDate) {
      nextErrors.deliveryDate = "Please choose a delivery date."
    } else if (!date || Number.isNaN(date.getTime())) {
      nextErrors.deliveryDate = "Please choose a valid delivery date."
    } else if (deliveryDate < today) {
      nextErrors.deliveryDate = "Delivery date cannot be in the past."
    }

    if (!deliveryAddress.trim()) {
      nextErrors.deliveryAddress = "Please enter a delivery address."
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting || !validate()) return

    setIsSubmitting(true)
    setSubmitError("")

    try {
      const token = await getTokenFromClient()

      if (!token) {
        setSubmitError(
          "Your session has expired. Please sign in again to place your order."
        )
        return
      }

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          menuId: item._id,
          deliveryDate: toDeliveryTimestamp(deliveryDate),
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim(),
        }),
      })
      const data = await readJson(response)

      if (!response.ok) {
        const errorMessage = getMessage(
          data,
          "We could not place your order. Please try again."
        )
        setSubmitError(errorMessage)
        toast.error(errorMessage)
        return
      }

      const insertedId =
        typeof data?.insertedId === "string" ? data.insertedId : ""
      const savedOrder = insertedId
        ? await loadCreatedOrder(insertedId, token)
        : null

      setOrder(
        savedOrder ?? {
          _id: insertedId || undefined,
          itemName: item.name,
          itemImage: image,
          price: item.price,
          vendorName: item.vendorName,
          deliveryDate: toDeliveryTimestamp(deliveryDate),
          deliveryAddress: deliveryAddress.trim(),
          status: "pending",
          requestDate: new Date().toISOString(),
        }
      )
      toast.success("Order placed successfully.")
    } catch {
      setSubmitError(
        "Something went wrong while placing your order. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        showCloseButton={!isSubmitting}
        aria-label={order ? "Order confirmation" : "Place your order"}
      >
        {order ? (
          <OrderReceipt
            item={item}
            order={order}
            image={image}
            onDone={() => onOpenChange(false)}
          />
        ) : (
          <>
            <DialogHeader>
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
                <ShoppingBag className="size-5" />
              </span>
              <DialogTitle className="mt-1 text-xl">
                Place your order
              </DialogTitle>
              <DialogDescription>
                Review your pizza, then choose when and where it should be
                delivered.
              </DialogDescription>
            </DialogHeader>

            <OrderItemSummary item={item} image={image} />

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-1.5">
                <Label htmlFor="delivery-date">
                  Delivery date
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="delivery-date"
                  type="date"
                  min={today}
                  value={deliveryDate}
                  onChange={(event) => {
                    setDeliveryDate(event.target.value)
                    setErrors((current) => ({
                      ...current,
                      deliveryDate: undefined,
                    }))
                  }}
                  aria-invalid={Boolean(errors.deliveryDate)}
                  aria-describedby={
                    errors.deliveryDate ? "delivery-date-error" : undefined
                  }
                  disabled={isSubmitting}
                  className="h-11"
                />
                {errors.deliveryDate && (
                  <p
                    id="delivery-date-error"
                    className="text-xs text-destructive"
                  >
                    {errors.deliveryDate}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="delivery-address">
                  Delivery address
                  <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="delivery-address"
                  value={deliveryAddress}
                  onChange={(event) => {
                    setDeliveryAddress(event.target.value)
                    setErrors((current) => ({
                      ...current,
                      deliveryAddress: undefined,
                    }))
                  }}
                  placeholder="House, road, area, city"
                  aria-invalid={Boolean(errors.deliveryAddress)}
                  aria-describedby={
                    errors.deliveryAddress
                      ? "delivery-address-error"
                      : undefined
                  }
                  disabled={isSubmitting}
                  className="min-h-20"
                />
                {errors.deliveryAddress && (
                  <p
                    id="delivery-address-error"
                    className="text-xs text-destructive"
                  >
                    {errors.deliveryAddress}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="order-message">
                  Message{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Textarea
                  id="order-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Anything the vendor should know? Allergies, extra instructions, landmark..."
                  disabled={isSubmitting}
                  className="min-h-20"
                />
              </div>

              <div className="rounded-xl bg-[#fdf7ee] p-4 text-sm ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Item total</span>
                  <span className="font-medium">৳{item.price}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    Free
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
                  <span className="font-semibold">Total due</span>
                  <span className="text-lg font-semibold text-[#e8452c] dark:text-orange-400">
                    ৳{item.price}
                  </span>
                </div>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive"
                >
                  {submitError}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="h-12 w-full rounded-full bg-[#e8452c] text-base font-semibold text-white shadow-sm shadow-orange-900/20 hover:bg-[#d13a23]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-5 animate-spin" />
                    Processing payment...
                  </>
                ) : (
                  <>
                    <CreditCard className="size-5" />
                    Pay ৳{item.price} (Demo)
                  </>
                )}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 shrink-0" />
                Demo payment only. No card is needed and you will not be
                charged.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function OrderItemSummary({ item, image }: { item: OrderItem; image: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#fdf7ee] p-3 ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
        {image ? (
          <Image
            src={image}
            alt={item.name}
            fill
            unoptimized
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Pizza className="size-7" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{item.name}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Store className="size-3.5 shrink-0 text-[#e8452c] dark:text-orange-400" />
          <span className="truncate">
            {getVendorName(item, item.vendorName)}
          </span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-[#e8452c] dark:text-orange-400" />
          <span className="truncate">{item.location}</span>
        </p>
      </div>

      <p className="shrink-0 text-lg font-semibold text-[#e8452c] dark:text-orange-400">
        ৳{item.price}
      </p>
    </div>
  )
}

function OrderReceipt({
  item,
  order,
  image,
  onDone,
}: {
  item: OrderItem
  order: OrderRecord
  image: string
  onDone: () => void
}) {
  const meta = statusMeta[order.status] ?? statusMeta.pending

  return (
    <>
      <DialogHeader className="items-start">
        <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
          <CheckCircle2 className="size-6" />
        </span>
        <DialogTitle className="mt-2 text-xl">Order placed</DialogTitle>
        <DialogDescription>
          Your demo payment was successful. Keep the details below for your
          records.
        </DialogDescription>
      </DialogHeader>

      <OrderItemSummary item={item} image={order.itemImage || image} />

      <dl className="space-y-4 rounded-2xl bg-[#fdf7ee] p-4 ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
        <InfoRow icon={Store} label="Vendor">
          <span className="flex flex-wrap items-center gap-2 font-medium">
            {getVendorName(order, order.vendorName)}
            {order.vendorPremium && <PremiumBadge />}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {item.location}
          </span>
        </InfoRow>

        <InfoRow icon={CalendarDays} label="Delivery date">
          <span className="font-medium">{formatDate(order.deliveryDate)}</span>
        </InfoRow>

        <InfoRow icon={MapPin} label="Delivery address">
          <span className="font-medium break-words">
            {order.deliveryAddress}
          </span>
        </InfoRow>

        <InfoRow icon={Clock3} label="Order status">
          <Badge variant="outline" className={cn("mt-0.5", meta.className)}>
            {meta.label}
          </Badge>
          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
            {meta.note}
          </span>
        </InfoRow>

        <InfoRow icon={CalendarDays} label="Request date">
          <span className="font-medium">
            {formatDate(order.requestDate, true)}
          </span>
        </InfoRow>
      </dl>

      <DialogFooter>
        <Button
          type="button"
          size="lg"
          onClick={onDone}
          className="h-11 w-full rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23] sm:w-auto"
        >
          Done
        </Button>
      </DialogFooter>
    </>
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
