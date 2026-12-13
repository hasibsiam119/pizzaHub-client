"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Clock,
  Crown,
  ShoppingBag,
  Store,
  TriangleAlert,
  UserRound,
  Users,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getRole, navItems, type Role } from "@/components/dashboard/nav-items"
import { getUserFromClient } from "@/lib/getUserFromClient"
import { getTokenFromClient } from "@/lib/getTokenFromClient"
import OverviewBarChart from "@/components/OverviewBarChart"
import StatCard from "@/components/StatCard"
import { cn } from "@/lib/utils"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type StatConfig = {
  endpoint: string
  cards: { key: string; title: string; icon: LucideIcon }[]
}

const statConfig: Record<Role, StatConfig> = {
  admin: {
    endpoint: "/admin/overview",
    cards: [
      { key: "totalUsers", title: "Total Users", icon: Users },
      { key: "totalVendors", title: "Total Vendors", icon: Store },
      { key: "totalCustomers", title: "Total Customers", icon: UserRound },
      { key: "totalMenuItems", title: "Total Menu Items", icon: UtensilsCrossed },
      { key: "pendingMenuItems", title: "Pending Menu Items", icon: Clock },
      { key: "totalTransactions", title: "Total Transactions", icon: Wallet },
    ],
  },
  customer: {
    endpoint: "/orders/overview",
    cards: [
      { key: "total", title: "Total Orders", icon: ShoppingBag },
      { key: "pending", title: "Pending Orders", icon: Clock },
      { key: "accepted", title: "Accepted Orders", icon: CircleCheck },
      { key: "rejected", title: "Rejected Orders", icon: CircleX },
    ],
  },
  vendor: {
    endpoint: "/vendor/overview",
    cards: [
      { key: "totalMenuItems", title: "Total Menu Items", icon: UtensilsCrossed },
      { key: "activeMenuItems", title: "Active Menu Items", icon: CircleCheck },
      { key: "pendingOrders", title: "Pending Orders", icon: Clock },
      { key: "acceptedOrders", title: "Accepted Orders", icon: ClipboardCheck },
      { key: "plan", title: "Current Plan", icon: Crown },
    ],
  },
}

const chartConfig: Record<
  Role,
  { title: string; keys: { key: string; label: string }[] }
> = {
  admin: {
    title: "Customers and vendors",
    keys: [
      { key: "totalCustomers", label: "Customers" },
      { key: "totalVendors", label: "Vendors" },
    ],
  },
  customer: {
    title: "My orders by status",
    keys: [
      { key: "pending", label: "Pending" },
      { key: "accepted", label: "Accepted" },
      { key: "rejected", label: "Rejected" },
    ],
  },
  vendor: {
    title: "Orders by status",
    keys: [
      { key: "pendingOrders", label: "Pending" },
      { key: "acceptedOrders", label: "Accepted" },
    ],
  },
}

const overviewCopy: Record<Role, string> = {
  vendor:
    "Manage your menu, keep an eye on customer orders and grow your pizza business.",
  customer:
    "Track your orders and discover your next favorite slice from PizzaHub.",
  admin:
    "Oversee users, menu listings and platform transactions from one place.",
}

const actionDescriptions: Record<string, string> = {
  "/dashboard/add-menu-item": "Create a new pizza listing for your storefront.",
  "/dashboard/my-menu-items":
    "Review and update the pizzas you have published.",
  "/dashboard/customer-orders": "See orders placed by customers at your store.",
  "/dashboard/subscription": "Manage your vendor plan and billing details.",
  "/dashboard/my-orders":
    "Track current orders and revisit your past favorites.",
  "/dashboard/manage-users": "Review customer, vendor and admin accounts.",
  "/dashboard/manage-menu-items":
    "Keep an eye on the pizzas listed on PizzaHub.",
  "/dashboard/transactions": "Follow platform payments and vendor payouts.",
  "/dashboard/profile": "Update your name and profile photo.",
}

export default function DashboardOverviewPage() {
  const { user, isPending } = getUserFromClient()

  const [stats, setStats] = useState<Record<string, number | string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const role = getRole((user as { role?: string } | null)?.role)
  const email = user?.email

  useEffect(() => {
    // Wait until the session has finished loading.
    if (isPending || !email) return

    let cancelled = false

    const loadStats = async () => {
      setLoading(true)
      setError("")

      try {
        const token = await getTokenFromClient()

        if (!token) {
          throw new Error("Please sign in again to view your dashboard.")
        }

        const res = await fetch(`${API_URL}${statConfig[role].endpoint}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })

        if (!res.ok) {
          throw new Error("We could not load your dashboard numbers.")
        }

        const data = (await res.json()) as Record<string, number | string>

        if (cancelled) return

        setStats(data ?? {})
      } catch (loadError) {
        if (cancelled) return

        setStats({})
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Something went wrong. Please try again."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadStats()

    return () => {
      cancelled = true
    }
  }, [email, isPending, role])

  if (isPending) {
    return <OverviewSkeleton />
  }

  if (!user) return null

  const firstName = user.name.trim().split(" ")[0]
  const actions = navItems[role].filter((item) => item.href !== "/dashboard")
  const cards = statConfig[role].cards
  const chart = chartConfig[role]
  const chartData = chart.keys.map((item) => ({
    label: item.label,
    value: Number(stats[item.key] ?? 0),
  }))
  const isPremiumPlan = role === "vendor" && stats.plan === "Premium"

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-[#e8452c]/10 blur-2xl" />
          <p className="relative text-xs font-semibold tracking-[0.16em] text-[#e8452c] uppercase dark:text-orange-400">
            {role} dashboard
          </p>
          <h2 className="relative mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back{firstName ? `, ${firstName}` : ""}.
          </h2>
          <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {overviewCopy[role]}
          </p>
        </CardContent>
      </Card>

      {loading ? (
        <StatsSkeleton />
      ) : error ? (
        <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <CardContent className="flex items-center gap-3 p-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <TriangleAlert className="size-5" />
            </span>
            <p className="text-sm text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <StatCard
                key={card.key}
                icon={card.icon}
                title={card.title}
                value={stats[card.key] ?? "—"}
                premium={isPremiumPlan && card.key === "plan"}
              />
            ))}
          </div>

          <OverviewBarChart title={chart.title} data={chartData} />
        </>
      )}

      <div
        className={cn(
          "grid gap-4",
          actions.length > 1 && "sm:grid-cols-2 xl:grid-cols-3"
        )}
      >
        {actions.map((action) => {
          const Icon = action.icon

          return (
            <Card
              key={action.id}
              className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md dark:bg-[#211a16] dark:ring-white/10"
            >
              <CardContent className="flex h-full flex-col p-5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{action.label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {actionDescriptions[action.href] ?? "Open this section."}
                </p>
                <Button
                  nativeButton={false}
                  render={<Link href={action.href} />}
                  variant="ghost"
                  className="mt-4 w-fit rounded-full px-3 text-[#e8452c] hover:bg-[#e8452c]/10 hover:text-[#e8452c] dark:text-orange-400 dark:hover:bg-[#e8452c]/15 dark:hover:text-orange-400"
                >
                  Open section
                  <ArrowRight className="size-4" />
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card
          key={index}
          className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10"
        >
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="size-11 shrink-0 rounded-xl" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="p-6 sm:p-8">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-8 w-64 max-w-full" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl" />
        </CardContent>
      </Card>
      <StatsSkeleton />
    </div>
  )
}
