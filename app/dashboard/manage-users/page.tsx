"use client"

import { useEffect, useState } from "react"
import {
  BadgeCheck,
  Ban,
  CalendarDays,
  CircleAlert,
  Eye,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldAlert,
  Users,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { getTokenFromClient } from "@/lib/getTokenFromClient"
import { cn } from "@/lib/utils"
import EmptyPanel from "@/components/dashboard/empty-panel"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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

const API_URL = process.env.NEXT_PUBLIC_API_URL

type User = {
  _id: string
  name: string
  email: string
  role?: string
  blocked?: boolean
  image?: string
  premium?: boolean
  emailVerified?: boolean
  createdAt?: string
}

const roleMeta: Record<string, { label: string; className: string }> = {
  customer: {
    label: "Customer",
    className:
      "bg-sky-500/10 text-sky-700 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300",
  },
  vendor: {
    label: "Vendor",
    className:
      "bg-amber-500/10 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300",
  },
  admin: {
    label: "Admin",
    className:
      "bg-violet-500/10 text-violet-700 ring-violet-600/20 dark:bg-violet-400/10 dark:text-violet-300",
  },
}

function getRoleMeta(role?: string) {
  return (
    roleMeta[role?.toLowerCase() ?? ""] ?? {
      label: role || "Unknown",
      className: "bg-muted text-muted-foreground",
    }
  )
}

function getInitials(name?: string) {
  if (!name) return "PH"

  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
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

export default function ManageUsersPage() {
  const { data: session, isPending } = authClient.useSession()
  const currentEmail = session?.user?.email
  const userRole = (session?.user as { role?: string } | null)?.role

  const [users, setUsers] = useState<User[]>([])
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  const [detailId, setDetailId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    if (!currentEmail || userRole !== "admin") return

    let cancelled = false

    const loadUsers = async () => {
      setLoading(true)
      setError("")

      try {
        const token = await getTokenFromClient()

        if (!token) {
          throw new Error("Please sign in again to view users.")
        }

        const params = new URLSearchParams()

        if (search.trim()) params.set("search", search.trim())
        if (roleFilter !== "all") params.set("role", roleFilter)

        const query = params.toString()
        const response = await fetch(
          `${API_URL}/admin/users${query ? `?${query}` : ""}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        )
        const data = await readJson(response)

        if (!response.ok) {
          throw new Error(getMessage(data, "Failed to load users."))
        }

        if (cancelled) return

        setUsers(Array.isArray(data) ? (data as User[]) : [])
      } catch (loadError) {
        if (cancelled) return

        setUsers([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load users."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadUsers()

    return () => {
      cancelled = true
    }
  }, [currentEmail, userRole, search, roleFilter, reloadKey])

  const handleToggleBlock = async (user: User) => {
    const nextBlocked = !user.blocked

    setUpdatingId(user._id)

    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Please sign in again.")
        return
      }

      const response = await fetch(`${API_URL}/admin/users/${user._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blocked: nextBlocked }),
      })
      const data = await readJson(response)

      if (!response.ok) {
        toast.error(getMessage(data, "This user cannot be updated."))
        return
      }

      setUsers((current) =>
        current.map((entry) =>
          entry._id === user._id ? { ...entry, blocked: nextBlocked } : entry
        )
      )
      toast.success(nextBlocked ? "User blocked." : "User unblocked.")
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setUpdatingId(null)
    }
  }

  if (isPending) {
    return <UsersSkeleton />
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

  const selectedUser = users.find((user) => user._id === detailId) ?? null
  const hasFilters = Boolean(search.trim() || roleFilter !== "all")

  return (
    <div className="space-y-5">
      <Card className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5 dark:bg-[#211a16] dark:ring-white/10">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
          <div className="grid gap-1.5">
            <Label htmlFor="user-search">Search users</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="user-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or email..."
                className="h-10 pl-9"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="user-role">Role</Label>
            <Select
              value={roleFilter}
              onValueChange={(value) => setRoleFilter(value ?? "all")}
            >
              <SelectTrigger id="user-role" className="h-10 w-full">
                <SelectValue>
                  {(value) =>
                    !value || value === "all"
                      ? "All roles"
                      : getRoleMeta(value).label
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
                <SelectItem value="vendor">Vendor</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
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
              setRoleFilter("all")
            }}
            className="mt-3 rounded-full"
          >
            Clear filters
          </Button>
        )}
      </Card>

      {loading ? (
        <UsersSkeleton />
      ) : error ? (
        <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <CircleAlert className="size-7" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">
              We could not load users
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
      ) : users.length === 0 ? (
        <EmptyPanel
          icon={Users}
          title="No users to show"
          description={
            hasFilters
              ? "No users match your search or role filter. Try different filters."
              : "Customer, vendor and admin accounts will appear here for review."
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {users.length}
            </span>{" "}
            {users.length === 1 ? "user" : "users"}.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {users.map((user) => (
              <UserCard
                key={user._id}
                user={user}
                isSelf={user.email === currentEmail}
                updating={updatingId === user._id}
                onView={() => setDetailId(user._id)}
                onToggleBlock={() => handleToggleBlock(user)}
              />
            ))}
          </div>
        </>
      )}

      {selectedUser && (
        <UserDetailsDialog
          key={selectedUser._id}
          user={selectedUser}
          isSelf={selectedUser.email === currentEmail}
          updating={updatingId === selectedUser._id}
          onToggleBlock={() => handleToggleBlock(selectedUser)}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  )
}

function UserCard({
  user,
  isSelf,
  updating,
  onView,
  onToggleBlock,
}: {
  user: User
  isSelf: boolean
  updating: boolean
  onView: () => void
  onToggleBlock: () => void
}) {
  const role = getRoleMeta(user.role)

  return (
    <Card className="gap-0 rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar size="lg" className="size-12">
            {user.image ? (
              <AvatarImage src={user.image} alt={user.name} />
            ) : null}
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-base font-semibold">
                {user.name || "Unnamed user"}
              </h2>
              {isSelf && (
                <Badge variant="outline" className="bg-muted">
                  You
                </Badge>
              )}
            </div>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="size-3.5 shrink-0 text-[#e8452c] dark:text-orange-400" />
              <span className="truncate">{user.email}</span>
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={role.className}>
                {role.label}
              </Badge>
              <Badge
                variant="outline"
                className={cn(
                  user.blocked
                    ? "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/20"
                    : "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-400"
                )}
              >
                {user.blocked ? "Blocked" : "Active"}
              </Badge>
              {user.premium && (
                <Badge
                  variant="outline"
                  className="bg-amber-500/10 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300"
                >
                  Premium
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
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
            type="button"
            variant={user.blocked ? "outline" : "destructive"}
            size="sm"
            disabled={isSelf || updating}
            onClick={onToggleBlock}
            className="ml-auto rounded-full"
            title={isSelf ? "You cannot block your own account" : undefined}
          >
            {updating ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : user.blocked ? (
              <ShieldCheck className="size-3.5" />
            ) : (
              <Ban className="size-3.5" />
            )}
            {user.blocked ? "Unblock" : "Block"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function UserDetailsDialog({
  user,
  isSelf,
  updating,
  onToggleBlock,
  onClose,
}: {
  user: User
  isSelf: boolean
  updating: boolean
  onToggleBlock: () => void
  onClose: () => void
}) {
  const role = getRoleMeta(user.role)

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>User details</DialogTitle>
          <DialogDescription>
            Account information and access status.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-4 rounded-2xl bg-[#fdf7ee] p-4 ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
          <Avatar size="lg" className="size-16">
            {user.image ? (
              <AvatarImage src={user.image} alt={user.name} />
            ) : null}
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold">
              {user.name || "Unnamed user"}
            </h3>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {user.email}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="outline" className={role.className}>
                {role.label}
              </Badge>
              <Badge
                variant="outline"
                className={cn(
                  user.blocked
                    ? "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/20"
                    : "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-400"
                )}
              >
                {user.blocked ? "Blocked" : "Active"}
              </Badge>
            </div>
          </div>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <dt className="text-muted-foreground">Account ID</dt>
            <dd className="max-w-[60%] truncate font-mono text-xs">
              {user._id}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <dt className="text-muted-foreground">Email verified</dt>
            <dd className="flex items-center gap-1.5 font-medium">
              {user.emailVerified ? (
                <>
                  <BadgeCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
                  Verified
                </>
              ) : (
                "Not verified"
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <dt className="text-muted-foreground">Premium vendor</dt>
            <dd className="font-medium">{user.premium ? "Yes" : "No"}</dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-4" />
              Joined
            </dt>
            <dd className="font-medium">{formatDate(user.createdAt)}</dd>
          </div>
        </dl>

        {user.blocked && (
          <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive">
            This user is blocked and cannot use protected features until they
            are unblocked.
          </p>
        )}

        {isSelf && (
          <p className="rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
            You cannot block your own admin account.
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
          <Button
            type="button"
            variant={user.blocked ? "default" : "destructive"}
            disabled={isSelf || updating}
            onClick={onToggleBlock}
            className={cn(
              "rounded-full",
              user.blocked &&
                "bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
            )}
          >
            {updating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : user.blocked ? (
              <ShieldCheck className="size-4" />
            ) : (
              <Ban className="size-4" />
            )}
            {user.blocked ? "Unblock user" : "Block user"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function UsersSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card
          key={index}
          className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10"
        >
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Skeleton className="size-12 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-5 w-32" />
              </div>
            </div>
            <div className="mt-4 flex gap-2 border-t pt-3">
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="ml-auto h-7 w-20 rounded-full" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
