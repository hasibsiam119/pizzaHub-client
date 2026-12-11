"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowRight, Loader2, Menu, Pizza } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  getRole,
  navItems,
  type NavItem,
  type Role,
} from "@/components/dashboard/nav-items"
import { cn } from "@/lib/utils"

type DashboardLayoutProps = {
  children: ReactNode
}

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard"
  return pathname === href || pathname.startsWith(`${href}/`)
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

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session, isPending } = authClient.useSession()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const user = session?.user ?? null
  const role = getRole((user as { role?: string } | null)?.role)
  const items = navItems[role]
  const activeItem = items.find((item) => isActivePath(pathname, item.href))
  const pageTitle = activeItem?.label ?? "Overview"
  const initials = getInitials(user?.name)

  if (isPending) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#fdf7ee] px-4 lg:min-h-[calc(100vh-5rem)] dark:bg-[#14100e]">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-[#e8452c]" />
          Loading your dashboard...
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#fdf7ee] px-4 py-16 lg:min-h-[calc(100vh-5rem)] dark:bg-[#14100e]">
        <Card className="w-full max-w-md rounded-2xl bg-white py-0 text-center shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <CardContent className="p-8">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
              <Pizza className="size-7" />
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight">
              Sign in to view your dashboard
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Your PizzaHub dashboard is only available after you sign in.
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/sign-in" />}
              className="mt-6 rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
            >
              Sign In
              <ArrowRight className="size-4" />
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#fdf7ee] lg:min-h-[calc(100vh-5rem)] dark:bg-[#14100e]">
      <div className="mx-auto flex max-w-[1600px] items-start">
        {/* Desktop sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-r border-black/5 bg-white/80 backdrop-blur lg:top-20 lg:flex lg:h-[calc(100vh-5rem)] dark:border-white/10 dark:bg-[#191210]/80">
          <SidebarContent
            role={role}
            pathname={pathname}
            name={user.name}
            email={user.email}
            image={user.image}
          />
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-5xl">
            <header className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                  <SheetTrigger
                    render={
                      <Button
                        variant="outline"
                        size="icon-lg"
                        aria-label="Open dashboard menu"
                        className="shrink-0 rounded-full lg:hidden"
                      />
                    }
                  >
                    <Menu className="size-5" />
                  </SheetTrigger>

                  <SheetContent
                    side="left"
                    className="w-72 max-w-xs gap-0 bg-[#fff8f0] p-0 dark:bg-[#191210]"
                  >
                    <SheetHeader className="sr-only">
                      <SheetTitle>Dashboard navigation</SheetTitle>
                      <SheetDescription>
                        Switch between your dashboard pages.
                      </SheetDescription>
                    </SheetHeader>
                    <SidebarContent
                      role={role}
                      pathname={pathname}
                      name={user.name}
                      email={user.email}
                      image={user.image}
                      onNavigate={() => setMobileMenuOpen(false)}
                    />
                  </SheetContent>
                </Sheet>

                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-[0.16em] text-[#e8452c] uppercase dark:text-orange-400">
                    {role} dashboard
                  </p>
                  <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">
                    {pageTitle}
                  </h1>
                </div>
              </div>

              <div className="hidden items-center gap-3 sm:flex">
                <Badge
                  variant="secondary"
                  className="bg-[#e8452c]/10 text-[#e8452c] capitalize dark:bg-[#e8452c]/15 dark:text-orange-400"
                >
                  {role}
                </Badge>
                <Avatar size="sm" className="size-9">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name} />
                  ) : null}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </div>
            </header>

            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-6"
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  )
}

type SidebarContentProps = {
  role: Role
  pathname: string
  name: string
  email: string
  image?: string | null
  onNavigate?: () => void
}

function SidebarContent({
  role,
  pathname,
  name,
  email,
  image,
  onNavigate,
}: SidebarContentProps) {
  const items = navItems[role]

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center gap-3 border-b border-black/5 px-4 py-5 pr-12 dark:border-white/10">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8452c] text-white shadow-sm shadow-orange-900/20">
          <Pizza className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold">PizzaHub</p>
          <p className="truncate text-xs text-muted-foreground capitalize">
            {role} dashboard
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
          Navigation
        </p>
        <nav aria-label="Dashboard sections" className="space-y-1">
          {items.map((item) => (
            <SidebarLink
              key={item.id}
              item={item}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-black/5 p-4 dark:border-white/10">
        <div className="flex items-center gap-3">
          <Avatar size="sm" className="size-9">
            {image ? <AvatarImage src={image} alt={name} /> : null}
            <AvatarFallback>{getInitials(name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function SidebarLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem
  pathname: string
  onNavigate?: () => void
}) {
  const Icon = item.icon
  const isActive = isActivePath(pathname, item.href)

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400"
          : "text-muted-foreground hover:bg-[#e8452c]/5 hover:text-foreground"
      )}
    >
      <Icon className="size-4 shrink-0" />
      {item.label}
    </Link>
  )
}
