"use client"

import Link from "next/link"
import { ArrowRight, ClipboardList, Pizza } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getRole, navItems, type Role } from "@/components/dashboard/nav-items"
import { cn } from "@/lib/utils"

const overviewCopy: Record<Role, string> = {
  vendor:
    "Manage your menu, keep an eye on customer orders and grow your pizza business.",
  customer:
    "Track your orders and discover your next favorite slice from PizzaHub.",
  admin:
    "Oversee users, menu listings and platform transactions from one place.",
}

const activityCopy: Record<Role, string> = {
  vendor: "New orders and menu updates will appear here.",
  customer: "Your latest orders will appear here after your first checkout.",
  admin: "New users, menu submissions and transactions will appear here.",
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
}

export default function DashboardOverviewPage() {
  const { data: session } = authClient.useSession()
  const user = session?.user

  if (!user) return null

  const role = getRole((user as { role?: string } | null)?.role)
  const firstName = user.name.trim().split(" ")[0]
  const actions = navItems[role].filter((item) => item.href !== "/dashboard")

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

      <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold">Recent activity</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                A quick look at what is happening.
              </p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fdf7ee] text-[#e8452c] dark:bg-[#14100e] dark:text-orange-400">
              <ClipboardList className="size-5" />
            </span>
          </div>

          <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-8 text-center">
            <Pizza className="size-6 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">Nothing to show yet</p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
              {activityCopy[role]}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
