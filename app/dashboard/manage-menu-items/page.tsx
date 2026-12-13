"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import {
  CalendarDays,
  Check,
  CircleAlert,
  Eye,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Store,
  Trash2,
  UtensilsCrossed,
  X,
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { pizzaCategories } from "@/lib/categories"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type MenuStatus = "pending" | "approved" | "rejected"

type MenuItem = {
  _id: string
  name: string
  category: string
  description?: string
  price: number
  image?: string
  location: string
  status?: string
  isActive?: boolean
  vendorId?: string
  vendorName?: string
  businessName?: string
  vendorBusinessName?: string
  vendorPremium?: boolean
  createdAt?: string
  updatedAt?: string
}

const statusMeta: Record<MenuStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className:
      "border-transparent bg-amber-100 text-amber-800 ring-amber-300/70 dark:bg-amber-400/20 dark:text-amber-200 dark:ring-amber-400/30",
  },
  approved: {
    label: "Approved",
    className:
      "border-transparent bg-emerald-100 text-emerald-800 ring-emerald-300/70 dark:bg-emerald-400/20 dark:text-emerald-200 dark:ring-emerald-400/30",
  },
  rejected: {
    label: "Rejected",
    className:
      "border-transparent bg-red-100 text-red-800 ring-red-300/70 dark:bg-red-400/20 dark:text-red-200 dark:ring-red-400/30",
  },
}

function normalizeStatus(status?: string | null): MenuStatus {
  if (status === "approved" || status === "rejected") return status
  return "pending"
}

function formatDate(value?: string) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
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

export default function ManageMenuItemsPage() {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id
  const userRole = (session?.user as { role?: string } | null)?.role

  const [items, setItems] = useState<MenuItem[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    if (!userId || userRole !== "admin") return

    let cancelled = false

    const loadItems = async () => {
      setLoading(true)
      setError("")

      try {
        const token = await getTokenFromClient()

        if (!token) {
          throw new Error("Please sign in again to view menu items.")
        }

        const params = new URLSearchParams()

        if (search.trim()) params.set("search", search.trim())
        if (statusFilter !== "all") params.set("status", statusFilter)
        if (categoryFilter !== "all") params.set("category", categoryFilter)

        const query = params.toString()
        const response = await fetch(
          `${API_URL}/admin/menu${query ? `?${query}` : ""}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        )
        const data = await readJson(response)

        if (!response.ok) {
          throw new Error(getMessage(data, "Failed to load menu items."))
        }

        if (cancelled) return

        setItems(Array.isArray(data) ? (data as MenuItem[]) : [])
      } catch (loadError) {
        if (cancelled) return

        setItems([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load menu items."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadItems()

    return () => {
      cancelled = true
    }
  }, [userId, userRole, search, statusFilter, categoryFilter, reloadKey])

  const handleStatusChange = async (item: MenuItem, status: MenuStatus) => {
    setUpdatingId(item._id)

    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again.")
        return
      }

      const response = await fetch(`${API_URL}/admin/menu/${item._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      })
      const data = await readJson(response)

      if (!response.ok) {
        toast.error(getMessage(data, "This item cannot be updated."))
        return
      }

      setItems((current) =>
        current.map((entry) =>
          entry._id === item._id ? { ...entry, status } : entry
        )
      )
      toast.success(`Item ${status}.`)
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDelete = async (item: MenuItem) => {
    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again.")
        return false
      }

      const response = await fetch(`${API_URL}/admin/menu/${item._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await readJson(response)

      if (!response.ok) {
        toast.error(getMessage(data, "Failed to delete this item."))
        return false
      }

      setItems((current) => current.filter((entry) => entry._id !== item._id))
      setDetailId((current) => (current === item._id ? null : current))
      toast.success(`${item.name} was deleted.`)
      return true
    } catch {
      toast.error("Something went wrong. Please try again.")
      return false
    }
  }

  if (isPending) {
    return <MenuItemsSkeleton />
  }

  if (!session?.user) {
    return null
  }

  if (userRole && userRole !== "admin") {
    return (
      <EmptyPanel
        icon={ShieldAlert}
        title="Admin access only"
        description="This section is only available to admin accounts."
      />
    )
  }

  const selectedItem = items.find((item) => item._id === detailId) ?? null
  const hasFilters = Boolean(
    search.trim() || statusFilter !== "all" || categoryFilter !== "all"
  )

  return (
    <div className="space-y-5">
      <Card className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5 dark:bg-[#211a16] dark:ring-white/10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_180px]">
          <div className="grid gap-1.5">
            <Label htmlFor="admin-menu-search">Search items</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="admin-menu-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by item name..."
                className="h-10 pl-9"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="admin-menu-status">Status</Label>
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value ?? "all")}
            >
              <SelectTrigger id="admin-menu-status" className="h-10 w-full">
                <SelectValue>
                  {(value) =>
                    !value || value === "all"
                      ? "All statuses"
                      : statusMeta[normalizeStatus(value)].label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="admin-menu-category">Category</Label>
            <Select
              value={categoryFilter}
              onValueChange={(value) => setCategoryFilter(value ?? "all")}
            >
              <SelectTrigger id="admin-menu-category" className="h-10 w-full">
                <SelectValue>
                  {(value) =>
                    !value || value === "all" ? "All categories" : value
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {pizzaCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("")
              setStatusFilter("all")
              setCategoryFilter("all")
            }}
            className="mt-3 rounded-full"
          >
            Clear filters
          </Button>
        )}
      </Card>

      {loading ? (
        <MenuItemsSkeleton />
      ) : error ? (
        <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-7" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">
              We could not load menu items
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
      ) : items.length === 0 ? (
        <EmptyPanel
          icon={UtensilsCrossed}
          title={hasFilters ? "No menu items found" : "No menu items to review"}
          description={
            hasFilters
              ? "No items match your search or filters. Try different filters."
              : "Vendor menu submissions will appear here for approval and management."
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {items.length}
            </span>{" "}
            {items.length === 1 ? "item" : "items"}.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <MenuItemCard
                key={item._id}
                item={item}
                updating={updatingId === item._id}
                onView={() => setDetailId(item._id)}
                onStatusChange={(status) => handleStatusChange(item, status)}
                onDelete={() => handleDelete(item)}
              />
            ))}
          </div>
        </>
      )}

      {selectedItem && (
        <MenuItemDetailsDialog
          key={selectedItem._id}
          item={selectedItem}
          updating={updatingId === selectedItem._id}
          onStatusChange={(status) => handleStatusChange(selectedItem, status)}
          onDelete={() => handleDelete(selectedItem)}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  )
}

function StatusBadge({ status }: { status?: string }) {
  const meta = statusMeta[normalizeStatus(status)]

  return (
    <Badge variant="outline" className={meta.className}>
      {meta.label}
    </Badge>
  )
}

function MenuItemCard({
  item,
  updating,
  onView,
  onStatusChange,
  onDelete,
}: {
  item: MenuItem
  updating: boolean
  onView: () => void
  onStatusChange: (status: MenuStatus) => void
  onDelete: () => Promise<boolean>
}) {
  const status = normalizeStatus(item.status)
  const isPublic = status === "approved" && item.isActive !== false

  return (
    <Card className="gap-0 overflow-hidden rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            unoptimized
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <UtensilsCrossed className="size-8" />
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <StatusBadge status={item.status} />
          <Badge
            variant="outline"
            className={cn(
              "bg-white/90 text-foreground ring-foreground/10 backdrop-blur dark:bg-black/60",
              !isPublic && "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isPublic ? "bg-emerald-500" : "bg-muted-foreground"
              )}
            />
            {isPublic ? "Public" : "Hidden"}
          </Badge>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold">{item.name}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Store className="size-3.5 text-[#e8452c] dark:text-orange-400" />
                {getVendorName(item, "Unknown vendor")}
              </span>
              {item.vendorPremium && <PremiumBadge />}
              <span aria-hidden="true">·</span>
              <span>{item.category}</span>
            </p>
          </div>
          <span className="shrink-0 text-base font-semibold text-[#e8452c] dark:text-orange-400">
            ৳{item.price}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description || "No description added."}
        </p>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 text-[#e8452c] dark:text-orange-400" />
          {item.location}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onView}
            className="rounded-full"
          >
            <Eye className="size-3.5" />
            Details
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={updating || status === "approved"}
            onClick={() => onStatusChange("approved")}
            className="rounded-full bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
          >
            {updating ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Check className="size-3.5" />
            )}
            Approve
          </Button>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={updating || status === "rejected"}
            onClick={() => onStatusChange("rejected")}
            className="rounded-full"
          >
            <X className="size-3.5" />
            Reject
          </Button>

          <div className="ml-auto">
            <DeleteItemButton
              itemName={item.name}
              onDelete={onDelete}
              disabled={updating}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function MenuItemDetailsDialog({
  item,
  updating,
  onStatusChange,
  onDelete,
  onClose,
}: {
  item: MenuItem
  updating: boolean
  onStatusChange: (status: MenuStatus) => void
  onDelete: () => Promise<boolean>
  onClose: () => void
}) {
  const status = normalizeStatus(item.status)
  const isPublic = status === "approved" && item.isActive !== false

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Menu item details</DialogTitle>
          <DialogDescription>
            Review this submission and update its status.
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              unoptimized
              sizes="(min-width: 640px) 28rem, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <UtensilsCrossed className="size-8" />
            </div>
          )}
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold">{item.name}</h3>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <Store className="size-3.5 text-[#e8452c] dark:text-orange-400" />
              <span className="truncate">
                {getVendorName(item, "Unknown vendor")}
              </span>
              {item.vendorPremium && <PremiumBadge />}
            </p>
          </div>
          <span className="shrink-0 text-lg font-semibold text-[#e8452c] dark:text-orange-400">
            ৳{item.price}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={item.status} />
          <Badge
            variant="outline"
            className={cn(
              isPublic
                ? "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-400"
                : "bg-muted text-muted-foreground"
            )}
          >
            {isPublic ? "Visible on Browse Menu" : "Hidden from Browse Menu"}
          </Badge>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <dt className="text-muted-foreground">Category</dt>
            <dd className="font-medium">{item.category}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="size-4" />
              Location
            </dt>
            <dd className="font-medium">{item.location}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-4" />
              Submitted
            </dt>
            <dd className="font-medium">{formatDate(item.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Description</dt>
            <dd className="mt-1 leading-relaxed">
              {item.description || "No description added."}
            </dd>
          </div>
        </dl>

        <div className="grid gap-1.5">
          <Label htmlFor="admin-item-status">Change status</Label>
          <Select
            value={status}
            onValueChange={(value) => {
              if (value) onStatusChange(normalizeStatus(value))
            }}
            disabled={updating}
          >
            <SelectTrigger id="admin-item-status" className="h-10 w-full">
              <SelectValue>
                {(value) => statusMeta[normalizeStatus(value)].label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Only approved and active items appear on the public Browse Menu.
          </p>
        </div>

        <DialogFooter className="items-center sm:justify-between">
          <DeleteItemButton itemName={item.name} onDelete={onDelete} />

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

function DeleteItemButton({
  itemName,
  onDelete,
  disabled,
}: {
  itemName: string
  onDelete: () => Promise<boolean>
  disabled?: boolean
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
        className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="size-3.5" />
        Delete
      </Button>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Confirm deleting ${itemName}`}
      className="flex items-center gap-1.5 rounded-full bg-destructive/5 px-2 py-1"
    >
      <span className="text-xs font-medium text-destructive">Delete?</span>
      <Button
        type="button"
        variant="destructive"
        size="xs"
        disabled={busy || disabled}
        onClick={async () => {
          setBusy(true)
          const deleted = await onDelete()
          setBusy(false)
          if (deleted) setConfirming(false)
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

function MenuItemsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card
          key={index}
          className="gap-0 overflow-hidden rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-14" />
            </div>
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <div className="flex gap-2 border-t pt-3">
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="ml-auto h-7 w-16 rounded-full" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
