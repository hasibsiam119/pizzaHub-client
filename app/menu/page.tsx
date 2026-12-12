"use client"

import { Suspense, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowRight,
  ArrowUpDown,
  MapPin,
  Pizza,
  Search,
  Store,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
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
import { getUserFromClient } from "@/lib/getUserFromClient"
import { pizzaCategories } from "@/lib/categories"
import { Toast } from "@base-ui/react"
import { toast } from "sonner"
import { getTokenFromClient } from "@/lib/getTokenFromClient"

type MenuItem = {
  _id: string
  name: string
  category: string
  price: number
  image: string
  location: string
  vendorName: string
  description?: string
}

// These match the categories and locations available in the menu collection.
const locations = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet"]

type SortOption = "default" | "price_asc" | "price_desc"

const sortLabels: Record<SortOption, string> = {
  default: "Default",
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
}

function getNextSort(sort: SortOption): SortOption {
  if (sort === "default") return "price_asc"
  if (sort === "price_asc") return "price_desc"
  return "default"
}

const BrowseMenuPage = () => {
  return (
    <Suspense fallback={<BrowseMenuFallback />}>
      <BrowseMenuContent />
    </Suspense>
  )
}

const BrowseMenuContent = () => {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get("category") ?? ""

  const [search, setSearch] = useState("")
  const [category, setCategory] = useState(initialCategory)
  const [location, setLocation] = useState("")
  const [sort, setSort] = useState<SortOption>("default")
  const [menus, setMenus] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchMenus = async () => {
      try {
        setLoading(true)

        const params = new URLSearchParams()

        if (search) params.append("search", search)
        if (category) params.append("category", category)
        if (location) params.append("location", location)
        if (sort !== "default") params.append("sort", sort)
        const token = getTokenFromClient()
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/menu?${params}`
        )

        const data = await res.json()
        setMenus(data)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchMenus()
  }, [search, category, location, sort])

  const hasFilters = Boolean(
    search || category || location || sort !== "default"
  )

  const clearFilters = () => {
    setSearch("")
    setCategory("")
    setLocation("")
    setSort("default")
  }

  return (
    <main>
      {/* Page header and filters */}
      <section className="bg-[#fdf7ee] py-10 sm:py-14 dark:bg-[#14100e]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl"
          >
            <p className="text-xs font-semibold tracking-[0.2em] text-[#e8452c] uppercase dark:text-orange-400">
              Browse menu
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Find your next favorite slice.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Search by pizza name, or filter by category and location to see
              what is baking near you.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-8 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5 dark:bg-[#211a16] dark:ring-white/10"
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_220px_220px_auto]">
              {/* Search */}
              <div className="grid gap-1.5 md:col-span-2 lg:col-span-1">
                <Label htmlFor="menu-search">Search</Label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="menu-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search pizza by name..."
                    className="h-10 pl-9"
                  />
                </div>
              </div>

              {/* Category filter */}
              <div className="grid gap-1.5">
                <Label htmlFor="menu-category">Category</Label>
                <Select
                  value={category || "all"}
                  onValueChange={(value) =>
                    setCategory(!value || value === "all" ? "" : value)
                  }
                >
                  <SelectTrigger id="menu-category" className="h-10 w-full">
                    <SelectValue>
                      {(value) =>
                        !value || value === "all" ? "All categories" : value
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {pizzaCategories.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Location filter */}
              <div className="grid gap-1.5">
                <Label htmlFor="menu-location">Location</Label>
                <Select
                  value={location || "all"}
                  onValueChange={(value) =>
                    setLocation(!value || value === "all" ? "" : value)
                  }
                >
                  <SelectTrigger id="menu-location" className="h-10 w-full">
                    <SelectValue>
                      {(value) =>
                        !value || value === "all" ? "All locations" : value
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All locations</SelectItem>
                    {locations.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price sort */}
              <div className="grid gap-1.5">
                <p className="text-sm leading-none font-medium">Sort by</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSort(getNextSort(sort))}
                  aria-label={`Sort by price. Current order: ${sortLabels[sort]}. Click to change.`}
                  className="h-10 justify-start rounded-full px-4 font-medium"
                >
                  <ArrowUpDown className="size-4" />
                  {sortLabels[sort]}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Menu grid */}
      <section className="bg-white py-10 sm:py-14 dark:bg-[#191210]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div aria-live="polite" aria-busy={loading}>
            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))}
              </div>
            ) : menus.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="items-center gap-0 rounded-2xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
                  <span className="flex size-14 items-center justify-center rounded-full bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
                    <Pizza className="size-7" />
                  </span>
                  <h2 className="mt-4 text-lg font-semibold">
                    No pizzas found
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    We could not find any pizzas matching your filters. Try a
                    different search, category or location.
                  </p>
                  {hasFilters && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={clearFilters}
                      className="mt-5 rounded-full"
                    >
                      Clear filters
                    </Button>
                  )}
                </Card>
              </motion.div>
            ) : (
              <>
                <p className="mb-5 text-sm text-muted-foreground">
                  Showing{" "}
                  <span className="font-medium text-foreground">
                    {menus.length}
                  </span>{" "}
                  {menus.length === 1 ? "pizza" : "pizzas"}
                </p>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {menus.map((menu, index) => (
                    <motion.div
                      key={menu._id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: index * 0.04,
                      }}
                      className="h-full"
                    >
                      <MenuCard menu={menu} />
                    </motion.div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

function MenuCard({ menu }: { menu: MenuItem }) {
  const user = getUserFromClient().user
  const role = (user as { role?: string } | null)?.role
  const isCustomer = role === "customer"
  return (
    <Card className="group h-full gap-0 overflow-hidden rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-lg dark:bg-[#211a16] dark:ring-white/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={menu.image}
          alt={menu.name}
          fill
          unoptimized
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <Badge
            variant="secondary"
            className="bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400"
          >
            {menu.category}
          </Badge>
          <span className="text-base font-semibold text-[#e8452c] dark:text-orange-400">
            ৳{menu.price}
          </span>
        </div>

        <div>
          <h2 className="text-lg leading-snug font-semibold tracking-tight">
            {menu.name}
          </h2>
          {menu.description && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {menu.description}
            </p>
          )}
        </div>

        <div className="mt-auto space-y-2 pt-1 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
            <span className="truncate">{menu.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Store className="size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
            <span className="truncate">{menu.vendorName}</span>
          </p>
        </div>
      </CardContent>

      <CardFooter className="rounded-b-2xl border-t bg-transparent p-4">
        <Button
          variant="outline"
          size="lg"
          nativeButton={!isCustomer}
          render={isCustomer ? <Link href={`/menu/${menu._id}`} /> : undefined}
          onClick={
            isCustomer
              ? undefined
              : () => toast.error("Only pizza lovers can order")
          }
          className="h-10 w-full rounded-full font-medium"
        >
          View Details
          <ArrowRight className="size-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-14" />
        </div>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-full rounded-full" />
      </div>
    </div>
  )
}

function BrowseMenuFallback() {
  return (
    <main>
      <section className="bg-[#fdf7ee] py-10 sm:py-14 dark:bg-[#14100e]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-4 h-10 w-80 max-w-full" />
          <Skeleton className="mt-4 h-4 w-full max-w-xl" />
          <div className="mt-8 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5 dark:bg-[#211a16] dark:ring-white/10">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_220px_220px_auto]">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default BrowseMenuPage
