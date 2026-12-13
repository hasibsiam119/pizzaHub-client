"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  CircleAlert,
  CircleX,
  Clock3,
  Eye,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  PlusCircle,
  Power,
  PowerOff,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { getTokenFromClient } from "@/lib/getTokenFromClient"
import { pizzaCategories } from "@/lib/categories"
import { cn } from "@/lib/utils"
import EmptyPanel from "@/components/dashboard/empty-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

const API_URL = process.env.NEXT_PUBLIC_API_URL

const locations = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet"]

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

type MenuStatus = "pending" | "approved" | "rejected"

type MenuItem = {
  _id: string
  name: string
  category: string
  description?: string
  price: number
  image: string
  images?: string[]
  location: string
  status: MenuStatus
  isActive: boolean
  vendorId: string
  vendorName?: string
  createdAt?: string
}

type EditValues = {
  name: string
  category: string
  description: string
  price: number
  location: string
  image: string
  images: string[]
}

type FieldName =
  "name" | "category" | "description" | "price" | "location" | "image"
type FieldErrors = Partial<Record<FieldName, string>>

const statusMeta: Record<
  MenuStatus,
  { label: string; className: string; icon: LucideIcon; note: string }
> = {
  approved: {
    label: "Approved",
    className:
      "border-transparent bg-emerald-100 text-emerald-800 ring-emerald-300/70 dark:bg-emerald-400/20 dark:text-emerald-200 dark:ring-emerald-400/30",
    icon: BadgeCheck,
    note: "Approved by the admin. Customers can order it while it is available.",
  },
  pending: {
    label: "Pending review",
    className:
      "border-transparent bg-amber-100 text-amber-800 ring-amber-300/70 dark:bg-amber-400/20 dark:text-amber-200 dark:ring-amber-400/30",
    icon: Clock3,
    note: "Waiting for admin approval. It is hidden from customers until it is approved.",
  },
  rejected: {
    label: "Rejected",
    className:
      "border-transparent bg-red-100 text-red-800 ring-red-300/70 dark:bg-red-400/20 dark:text-red-200 dark:ring-red-400/30",
    icon: CircleX,
    note: "Rejected by the admin, so it is never shown to customers. Update the details to resubmit it for review.",
  },
}

function normalizeStatus(status: string): MenuStatus {
  if (status === "approved" || status === "rejected") return status
  return "pending"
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

function formatDate(value?: string) {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default function MyMenuItemsPage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id
  const role = (session?.user as { role?: string } | undefined)?.role

  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [editId, setEditId] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    let cancelled = false

    const loadItems = async () => {
      try {
        const token = await getTokenFromClient()

        if (!token) {
          throw new Error("Please sign in again to view your menu items.")
        }

        const response = await fetch(`${API_URL}/menu/vendor/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        const data = await readJson(response)

        if (!response.ok) {
          throw new Error(getMessage(data, "Failed to load your menu items."))
        }

        if (cancelled) return

        setItems(
          Array.isArray(data)
            ? (data as MenuItem[]).map((item) => ({
                ...item,
                status: normalizeStatus(item.status),
              }))
            : []
        )
        setError("")
      } catch (loadError) {
        if (cancelled) return

        setItems([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load your menu items."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadItems()

    return () => {
      cancelled = true
    }
  }, [userId, reloadKey])

  const handleToggleAvailability = async (item: MenuItem) => {
    setTogglingId(item._id)

    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again.")
        return false
      }

      const nextActive = !item.isActive
      const response = await fetch(`${API_URL}/menu/${item._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: nextActive }),
      })
      const data = await readJson(response)

      if (!response.ok) {
        if (response.status === 403) {
          toast.error(
            getMessage(data, "You cannot make this item available."),
            {
              action: {
                label: "Upgrade",
                onClick: () => router.push("/dashboard/subscription"),
              },
            }
          )
        } else {
          toast.error(getMessage(data, "Failed to update availability."))
        }
        return false
      }

      setItems((current) =>
        current.map((entry) =>
          entry._id === item._id ? { ...entry, isActive: nextActive } : entry
        )
      )
      toast.success(
        nextActive
          ? "Item is now available to customers."
          : "Item is now hidden from customers."
      )
      return true
    } catch {
      toast.error("Something went wrong. Please try again.")
      return false
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async (item: MenuItem) => {
    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again.")
        return false
      }

      const response = await fetch(`${API_URL}/menu/${item._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await readJson(response)

      if (!response.ok) {
        toast.error(getMessage(data, "Failed to delete this menu item."))
        return false
      }

      setItems((current) => current.filter((entry) => entry._id !== item._id))
      setDetailId((current) => (current === item._id ? null : current))
      setEditId((current) => (current === item._id ? null : current))
      toast.success(`${item.name} was deleted.`)
      return true
    } catch {
      toast.error("Something went wrong. Please try again.")
      return false
    }
  }

  const handleSaved = (itemId: string, values: EditValues) => {
    setItems((current) =>
      current.map((entry) =>
        entry._id === itemId
          ? { ...entry, ...values, status: "pending" as const }
          : entry
      )
    )
    setEditId(null)
  }

  const detailItem = items.find((item) => item._id === detailId) ?? null
  const editItem = items.find((item) => item._id === editId) ?? null

  if (isPending) {
    return <MenuItemsSkeleton />
  }

  if (!session?.user) {
    return null
  }

  if (role && role !== "vendor") {
    return (
      <EmptyPanel
        icon={ShieldAlert}
        title="Vendor access only"
        description="This section is only available to vendor accounts. Sign in with a vendor account to manage a storefront menu."
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Review the pizzas in your storefront, follow their approval status
            and control what customers can order.
          </p>
          {!loading && !error && items.length > 0 && (
            <p className="mt-1 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">
                {items.length}
              </span>{" "}
              {items.length === 1 ? "item" : "items"} in your menu
            </p>
          )}
        </div>
        <AddMenuItemButton />
      </div>

      {loading ? (
        <MenuItemsSkeleton />
      ) : error ? (
        <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-7" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">
              We could not load your menu
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {error}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setLoading(true)
                setError("")
                setReloadKey((key) => key + 1)
              }}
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
          title="Your menu is empty"
          description="Add your first pizza to start building the menu customers will see."
          action={<AddMenuItemButton />}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <MenuItemCard
              key={item._id}
              item={item}
              toggling={togglingId === item._id}
              onView={() => setDetailId(item._id)}
              onEdit={() => setEditId(item._id)}
              onToggle={() => void handleToggleAvailability(item)}
              onDelete={() => handleDelete(item)}
            />
          ))}
        </div>
      )}

      {detailItem && (
        <ItemDetailsSheet
          key={detailItem._id}
          item={detailItem}
          toggling={togglingId === detailItem._id}
          onClose={() => setDetailId(null)}
          onEdit={() => {
            setDetailId(null)
            setEditId(detailItem._id)
          }}
          onToggle={() => void handleToggleAvailability(detailItem)}
          onDelete={() => handleDelete(detailItem)}
        />
      )}

      {editItem && (
        <EditItemSheet
          key={editItem._id}
          item={editItem}
          onClose={() => setEditId(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}

function AddMenuItemButton() {
  return (
    <Button
      nativeButton={false}
      render={<Link href="/dashboard/add-menu-item" />}
      className="w-fit rounded-full bg-[#e8452c] px-5 font-semibold text-white hover:bg-[#d13a23]"
    >
      <PlusCircle className="size-4" />
      Add Menu Item
    </Button>
  )
}

function StatusBadge({ status }: { status: MenuStatus }) {
  const meta = statusMeta[status]
  const Icon = meta.icon

  return (
    <Badge variant="outline" className={meta.className}>
      <Icon className="size-3.5" />
      {meta.label}
    </Badge>
  )
}

function MenuItemCard({
  item,
  toggling,
  onView,
  onEdit,
  onToggle,
  onDelete,
}: {
  item: MenuItem
  toggling: boolean
  onView: () => void
  onEdit: () => void
  onToggle: () => void
  onDelete: () => Promise<boolean>
}) {
  return (
    <Card className="group gap-0 overflow-hidden rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-md dark:bg-[#211a16] dark:ring-white/10">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            unoptimized
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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
              !item.isActive && "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                item.isActive ? "bg-emerald-500" : "bg-muted-foreground"
              )}
            />
            {item.isActive ? "Available" : "Unavailable"}
          </Badge>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold tracking-tight">
              {item.name}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5 text-[#e8452c] dark:text-orange-400" />
                {item.location}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.category}</span>
            </p>
          </div>
          <span className="shrink-0 text-base font-semibold text-[#e8452c] dark:text-orange-400">
            ৳{item.price}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description || "No description added yet."}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 rounded-xl border border-black/5 bg-[#fdf7ee] px-3 py-2.5 dark:border-white/10 dark:bg-[#14100e]">
          <div>
            <p className="text-xs font-medium">Available to order</p>
            <p className="text-[11px] text-muted-foreground">
              {item.isActive
                ? "Customers can order this pizza."
                : "Hidden from customers."}
            </p>
          </div>
          <AvailabilityToggle
            checked={item.isActive}
            busy={toggling}
            label={`Make ${item.name} ${item.isActive ? "unavailable" : "available"}`}
            onCheckedChange={onToggle}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onView}>
            <Eye className="size-4" />
            Details
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onEdit}>
            <Pencil className="size-4" />
            Edit
          </Button>
          <div className="ml-auto">
            <DeleteItemButton itemName={item.name} onDelete={onDelete} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AvailabilityToggle({
  checked,
  busy,
  label,
  onCheckedChange,
}: {
  checked: boolean
  busy?: boolean
  label: string
  onCheckedChange: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-busy={busy || undefined}
      disabled={busy}
      onClick={onCheckedChange}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60",
        checked ? "bg-emerald-500" : "bg-muted-foreground/30"
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute left-0.5 inline-flex size-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-5" : "translate-x-0"
        )}
      >
        {busy ? (
          <Loader2 className="size-3 animate-spin text-muted-foreground" />
        ) : null}
      </span>
    </button>
  )
}

function ItemDetailsSheet({
  item,
  toggling,
  onClose,
  onEdit,
  onToggle,
  onDelete,
}: {
  item: MenuItem
  toggling: boolean
  onClose: () => void
  onEdit: () => void
  onToggle: () => void
  onDelete: () => Promise<boolean>
}) {
  const meta = statusMeta[item.status]
  const StatusIcon = meta.icon
  const submitted = formatDate(item.createdAt)

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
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
              <UtensilsCrossed className="size-10" />
            </div>
          )}
          <div className="absolute inset-x-3 top-3">
            <StatusBadge status={item.status} />
          </div>
        </div>

        <SheetHeader className="border-b p-5">
          <SheetTitle className="text-lg">{item.name}</SheetTitle>
          <SheetDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{item.location}</span>
            {submitted && (
              <>
                <span aria-hidden="true">·</span>
                <span>Added {submitted}</span>
              </>
            )}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-black/5 p-3 dark:border-white/10">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Price
              </p>
              <p className="mt-1 text-lg font-semibold text-[#e8452c] dark:text-orange-400">
                ৳{item.price}
              </p>
            </div>
            <div className="rounded-xl border border-black/5 p-3 dark:border-white/10">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Category
              </p>
              <p className="mt-1 text-sm font-medium">{item.category}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Description</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {item.description || "No description added yet."}
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-black/5 p-3 dark:border-white/10">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <StatusIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{meta.label}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {meta.note}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-black/5 p-3 dark:border-white/10">
            <div>
              <p className="text-sm font-semibold">Available to order</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.isActive
                  ? "Customers can order this pizza."
                  : "This pizza is hidden from customers."}
              </p>
            </div>
            <AvailabilityToggle
              checked={item.isActive}
              busy={toggling}
              label={`Make ${item.name} ${item.isActive ? "unavailable" : "available"}`}
              onCheckedChange={onToggle}
            />
          </div>
        </div>

        <SheetFooter className="flex-row flex-wrap items-center gap-2 border-t p-4">
          <DeleteItemButton itemName={item.name} onDelete={onDelete} />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggle}
              disabled={toggling}
            >
              {item.isActive ? (
                <>
                  <PowerOff className="size-4" />
                  Hide
                </>
              ) : (
                <>
                  <Power className="size-4" />
                  Make available
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onEdit}
              className="bg-[#e8452c] font-semibold text-white hover:bg-[#d13a23]"
            >
              <Pencil className="size-4" />
              Edit details
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function EditItemSheet({
  item,
  onClose,
  onSaved,
}: {
  item: MenuItem
  onClose: () => void
  onSaved: (itemId: string, values: EditValues) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const extraInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    name: item.name,
    category: item.category,
    description: item.description ?? "",
    price: String(item.price),
    location: item.location,
    image: item.image,
    images: item.images ?? [],
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isUploading, setIsUploading] = useState(false)
  const [isUploadingExtra, setIsUploadingExtra] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const nameId = `edit-name-${item._id}`
  const priceId = `edit-price-${item._id}`
  const categoryId = `edit-category-${item._id}`
  const locationId = `edit-location-${item._id}`
  const descriptionId = `edit-description-${item._id}`

  const setField = (field: FieldName, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const uploadFile = async (file: File) => {
    const formData = new FormData()
    formData.append("image", file)

    const response = await fetch("/auth/upload-image", {
      method: "POST",
      body: formData,
    })
    const data = await readJson(response)

    if (!response.ok || typeof data?.url !== "string") {
      throw new Error(
        getMessage(data, "Image upload failed. Please try again.")
      )
    }

    return data.url
  }

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG or WebP image.")
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be 5 MB or smaller.")
      return
    }

    setIsUploading(true)

    try {
      const url = await uploadFile(file)
      setField("image", url)
      toast.success("Image uploaded.")
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again."
      )
    } finally {
      setIsUploading(false)
    }
  }

  const handleExtraImageChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return

    if (form.images.length >= 3) {
      toast.error("You can add up to 3 extra images.")
      return
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG or WebP image.")
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be 5 MB or smaller.")
      return
    }

    setIsUploadingExtra(true)

    try {
      const url = await uploadFile(file)
      setForm((current) => ({
        ...current,
        images:
          current.images.length >= 3
            ? current.images
            : [...current.images, url],
      }))
      toast.success("Extra image uploaded.")
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again."
      )
    } finally {
      setIsUploadingExtra(false)
    }
  }

  const removeExtraImage = (url: string) => {
    if (isUploadingExtra || isSubmitting) return

    setForm((current) => ({
      ...current,
      images: current.images.filter((image) => image !== url),
    }))
  }

  const validate = () => {
    const nextErrors: FieldErrors = {}
    const numericPrice = Number(form.price)

    if (!form.name.trim()) {
      nextErrors.name = "Please enter the item name."
    }

    if (!form.category) {
      nextErrors.category = "Please select a category."
    }

    if (!form.location) {
      nextErrors.location = "Please select a location."
    }

    if (!form.description.trim()) {
      nextErrors.description = "Please enter a description."
    }

    if (!form.price.trim()) {
      nextErrors.price = "Please enter a price."
    } else if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Price must be a positive number."
    }

    if (!form.image) {
      nextErrors.image = "Please upload an item image."
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isUploading || isUploadingExtra || isSubmitting) return

    if (!validate()) {
      toast.error("Please fix the highlighted fields before saving.")
      return
    }

    const values: EditValues = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      location: form.location,
      image: form.image,
      images: form.images,
    }

    const changes: Record<string, string | number | string[]> = {}

    if (values.name !== item.name) changes.name = values.name
    if (values.category !== item.category) changes.category = values.category
    if (values.description !== (item.description ?? "")) {
      changes.description = values.description
    }
    if (values.price !== item.price) changes.price = values.price
    if (values.location !== item.location) changes.location = values.location
    if (values.image !== item.image) changes.image = values.image
    if (
      JSON.stringify(values.images) !== JSON.stringify(item.images ?? [])
    ) {
      changes.images = values.images
    }

    if (Object.keys(changes).length === 0) {
      toast.info("No changes to save.")
      onClose()
      return
    }

    setIsSubmitting(true)

    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again.")
        return
      }

      const response = await fetch(`${API_URL}/menu/${item._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(changes),
      })
      const data = await readJson(response)

      if (!response.ok) {
        toast.error(getMessage(data, "Failed to update this menu item."))
        return
      }

      onSaved(item._id, values)
      toast.success("Changes saved. Your item is pending review.")
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b p-5">
          <SheetTitle>Edit menu item</SheetTitle>
          <SheetDescription>
            Update the details customers see. Edited items go back to admin
            review before they appear on the menu again.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {item.status === "rejected" && (
              <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive">
                This item was rejected and is hidden from customers. Saving your
                changes resubmits it for admin approval.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor={nameId}>
                  Item name
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={nameId}
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? `${nameId}-error` : undefined}
                  disabled={isSubmitting}
                  className="h-10"
                />
                {errors.name && (
                  <p
                    id={`${nameId}-error`}
                    className="text-xs text-destructive"
                  >
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor={priceId}>
                  Price (৳)
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={priceId}
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => setField("price", event.target.value)}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={
                    errors.price ? `${priceId}-error` : undefined
                  }
                  disabled={isSubmitting}
                  className="h-10"
                />
                {errors.price && (
                  <p
                    id={`${priceId}-error`}
                    className="text-xs text-destructive"
                  >
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor={categoryId}>
                  Category
                  <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.category || null}
                  onValueChange={(value) => setField("category", value ?? "")}
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    id={categoryId}
                    className="h-10 w-full"
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={
                      errors.category ? `${categoryId}-error` : undefined
                    }
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {pizzaCategories.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p
                    id={`${categoryId}-error`}
                    className="text-xs text-destructive"
                  >
                    {errors.category}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor={locationId}>
                  Location
                  <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.location || null}
                  onValueChange={(value) => setField("location", value ?? "")}
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    id={locationId}
                    className="h-10 w-full"
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={
                      errors.location ? `${locationId}-error` : undefined
                    }
                  >
                    <SelectValue placeholder="Select a location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.location && (
                  <p
                    id={`${locationId}-error`}
                    className="text-xs text-destructive"
                  >
                    {errors.location}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <Label>
                Item image
                <span className="text-destructive">*</span>
              </Label>
              <div className="flex items-center gap-3">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                  {form.image ? (
                    <Image
                      src={form.image}
                      alt="Menu item"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <ImagePlus className="size-5" />
                    </div>
                  )}
                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                      <Loader2 className="size-4 animate-spin" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_IMAGE_TYPES.join(",")}
                    onChange={handleImageChange}
                    disabled={isUploading || isSubmitting}
                    className="sr-only"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploading || isSubmitting}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus className="size-4" />
                    {form.image ? "Change image" : "Upload image"}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG or WebP. Maximum 5 MB.
                  </p>
                </div>
              </div>
              {errors.image && (
                <p className="text-xs text-destructive">{errors.image}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label>Extra images (optional)</Label>
              <input
                ref={extraInputRef}
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                onChange={handleExtraImageChange}
                disabled={
                  isUploading ||
                  isUploadingExtra ||
                  isSubmitting ||
                  form.images.length >= 3
                }
                className="sr-only"
              />

              <div className="grid grid-cols-3 gap-2">
                {form.images.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted"
                  >
                    <Image
                      src={url}
                      alt="Extra menu item image"
                      fill
                      unoptimized
                      sizes="140px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExtraImage(url)}
                      disabled={isUploadingExtra || isSubmitting}
                      aria-label="Remove extra image"
                      className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 disabled:opacity-60"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}

                {form.images.length < 3 && (
                  <button
                    type="button"
                    onClick={() => extraInputRef.current?.click()}
                    disabled={isUploading || isUploadingExtra || isSubmitting}
                    className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-muted/40 p-1 text-center text-muted-foreground transition-colors hover:bg-muted disabled:opacity-60"
                  >
                    {isUploadingExtra ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <ImagePlus className="size-4" />
                    )}
                    <span className="text-[11px] font-medium">
                      {isUploadingExtra ? "Uploading…" : "Add image"}
                    </span>
                  </button>
                )}
              </div>

              <p className="text-xs text-muted-foreground">
                {form.images.length}/3 extra photos. JPG, PNG or WebP. Maximum
                5 MB each.
              </p>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor={descriptionId}>
                Description
                <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id={descriptionId}
                value={form.description}
                onChange={(event) =>
                  setField("description", event.target.value)
                }
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? `${descriptionId}-error` : undefined
                }
                disabled={isSubmitting}
                className="min-h-24"
              />
              {errors.description && (
                <p
                  id={`${descriptionId}-error`}
                  className="text-xs text-destructive"
                >
                  {errors.description}
                </p>
              )}
            </div>
          </div>

          <SheetFooter className="flex-row items-center justify-end gap-2 border-t p-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isUploading || isUploadingExtra}
              className="bg-[#e8452c] font-semibold text-white hover:bg-[#d13a23]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving…
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

function DeleteItemButton({
  itemName,
  onDelete,
  className,
}: {
  itemName: string
  onDelete: () => Promise<boolean>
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
        onClick={() => setConfirming(true)}
        className={cn(
          "text-destructive hover:bg-destructive/10 hover:text-destructive",
          className
        )}
      >
        <Trash2 className="size-4" />
        Delete
      </Button>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Confirm deleting ${itemName}`}
      className={cn(
        "flex items-center gap-1.5 rounded-full bg-destructive/5 px-2 py-1",
        className
      )}
    >
      <span className="text-xs font-medium text-destructive">Delete?</span>
      <Button
        type="button"
        variant="destructive"
        size="xs"
        disabled={busy}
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
        disabled={busy}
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
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="flex gap-2 border-t pt-3">
              <Skeleton className="h-7 w-20 rounded-lg" />
              <Skeleton className="h-7 w-16 rounded-lg" />
              <Skeleton className="ml-auto h-7 w-16 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
