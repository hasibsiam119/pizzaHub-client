"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShoppingCart,
  Sun,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { getDashboardPath } from "@/lib/dashboard-path"
import { getTokenFromClient } from "@/lib/getTokenFromClient"
import PremiumBadge from "@/components/shared/premium-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
]

const Navbar = () => {
  const pathname = usePathname()
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const { data: session, isPending } = authClient.useSession()

  const user = session?.user ?? null
  const email = user?.email ?? ""
  const dashboardPath = getDashboardPath()

  const [pendingOrders, setPendingOrders] = useState({
    email: "",
    count: 0,
  })

  const pendingCount = pendingOrders.email === email ? pendingOrders.count : 0

  useEffect(() => {
    if (!email) return

    let cancelled = false

    const loadPendingOrders = async () => {
      try {
        const token = await getTokenFromClient()

        if (!token) return

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/orders/overview`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        )

        if (!response.ok) return

        const data = await response.json()

        if (!cancelled) {
          setPendingOrders({ email, count: Number(data.pending) || 0 })
        }
      } catch {
        // Keep the badge hidden if the request fails.
      }
    }

    void loadPendingOrders()

    return () => {
      cancelled = true
    }
  }, [email, pathname])

  // Dashboard is only part of the navigation for signed-in users.
  const links = user
    ? [...navLinks, { label: "Dashboard", href: dashboardPath }]
    : navLinks

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`)

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "PH"

  const handleSignOut = async () => {
    const { error } = await authClient.signOut()

    if (error) {
      toast.error(error.message || "We could not sign you out.")
      return
    }

    toast.success("You have been signed out.")
    router.push("/")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8452c]/10 bg-[#fff8f0]/85 backdrop-blur-lg dark:border-white/10 dark:bg-[#191210]/90">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-2 px-4 sm:px-6 lg:h-20 lg:grid-cols-[1fr_auto_1fr]">
        {/* Branding */}
        <Link
          href="/"
          aria-label="PizzaHub — Home"
          className="flex min-w-0 flex-col justify-center justify-self-start"
        >
          <Image
            src="/PizzaHub Orbit Slice Logo.png"
            alt="PizzaHub"
            width={2172}
            height={724}
            priority
            className="h-auto w-36 sm:w-40 lg:w-44 dark:hue-rotate-180 dark:invert"
          />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 justify-self-center lg:flex"
        >
          {links.map((link) => {
            const active = isActive(link.href)

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-[#e8452c]/10 hover:text-foreground",
                  active &&
                    "bg-[#e8452c]/10 text-[#e8452c] hover:text-[#e8452c] dark:text-orange-400 dark:hover:text-orange-400"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1 justify-self-end sm:gap-2">
          <Link
            href="/dashboard/my-orders"
            aria-label={
              pendingCount > 0
                ? `View cart, ${pendingCount} pending ${
                    pendingCount === 1 ? "order" : "orders"
                  }`
                : "View cart"
            }
            className={buttonVariants({
              variant: "ghost",
              size: "icon-lg",
              className:
                "relative rounded-full text-foreground hover:bg-[#e8452c]/10",
            })}
          >
            <ShoppingCart className="size-5" />
            {pendingCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e8452c] px-1.5 text-[11px] font-semibold text-white ring-2 ring-[#fff8f0] dark:ring-[#191210]">
                {pendingCount > 99 ? "99+" : pendingCount}
              </span>
            )}
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label="Toggle light and dark theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            className="rounded-full text-foreground hover:bg-[#e8452c]/10"
          >
            <Sun className="hidden size-5 dark:block" />
            <Moon className="size-5 dark:hidden" />
          </Button>

          {isPending ? (
            <div
              aria-hidden="true"
              className="hidden h-10 w-28 animate-pulse rounded-full bg-muted lg:block"
            />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    aria-label="Open profile menu"
                    className="hidden h-10 gap-2 rounded-full pr-2.5 pl-1.5 hover:bg-[#e8452c]/10 lg:inline-flex"
                  />
                }
              >
                <Avatar size="sm" className="size-8">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name} />
                  ) : null}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <span className="hidden max-w-40 truncate text-sm font-medium sm:block">
                  {user.name}
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-2">
                    <span className="block truncate text-lg font-medium text-foreground">
                      {user.name}
                    </span>
                    <span className="mt-1 flex items-center gap-2">
                      <span className="block truncate text-xs font-bold text-muted-foreground capitalize">
                        {(user as { role?: string }).role}
                      </span>
                      {(user as { premium?: boolean }).premium && (
                        <PremiumBadge />
                      )}
                    </span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem render={<Link href={dashboardPath} />}>
                  <LayoutDashboard />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                  <Settings />
                  Profile Settings
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                  <LogOut />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "hidden rounded-full px-4 font-medium hover:bg-[#e8452c]/10 lg:inline-flex"
                )}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "hidden rounded-full bg-[#e8452c] px-5 font-semibold text-white shadow-sm shadow-orange-900/20 hover:bg-[#d13a23] lg:inline-flex"
                )}
              >
                Join for Free
              </Link>
            </>
          )}

          {/* Mobile menu */}
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label="Open menu"
                  className="rounded-full text-foreground hover:bg-[#e8452c]/10 lg:hidden"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent className="w-4/5 max-w-xs bg-[#fff8f0] dark:bg-[#191210]">
              <SheetHeader className="border-b border-[#e8452c]/10 px-5 py-5 dark:border-white/10">
                <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
                <SheetDescription>
                  Freshly Baked, Happily Delivered.
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-3"
              >
                {links.map((link) => {
                  const active = isActive(link.href)

                  return (
                    <SheetClose
                      key={link.href}
                      render={
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center rounded-xl px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-[#e8452c]/10",
                            active &&
                              "bg-[#e8452c]/10 text-[#e8452c] dark:text-orange-400"
                          )}
                        />
                      }
                    >
                      {link.label}
                    </SheetClose>
                  )
                })}
              </nav>

              <SheetFooter className="border-t border-[#e8452c]/10 px-5 py-5 dark:border-white/10">
                {isPending ? (
                  <div className="h-12 w-full animate-pulse rounded-full bg-muted" />
                ) : user ? (
                  <>
                    <div className="flex items-center gap-3 pb-2">
                      <Avatar size="lg">
                        {user.image ? (
                          <AvatarImage src={user.image} alt={user.name} />
                        ) : null}
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <SheetClose
                      render={
                        <Link
                          href="/dashboard/profile"
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "lg" }),
                            "w-full justify-start rounded-full px-3"
                          )}
                        />
                      }
                    >
                      <Settings className="size-4" />
                      Profile Settings
                    </SheetClose>

                    <SheetClose
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="lg"
                          onClick={handleSignOut}
                          className="w-full justify-start rounded-full px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        />
                      }
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </SheetClose>
                  </>
                ) : (
                  <>
                    <SheetClose
                      render={
                        <Link
                          href="/sign-in"
                          className={cn(
                            buttonVariants({ variant: "outline", size: "lg" }),
                            "w-full rounded-full"
                          )}
                        />
                      }
                    >
                      Sign In
                    </SheetClose>
                    <SheetClose
                      render={
                        <Link
                          href="/sign-up"
                          className={cn(
                            buttonVariants({ size: "lg" }),
                            "w-full rounded-full bg-[#e8452c] font-semibold text-white hover:bg-[#d13a23]"
                          )}
                        />
                      }
                    >
                      Join for Free
                    </SheetClose>
                  </>
                )}
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default Navbar
