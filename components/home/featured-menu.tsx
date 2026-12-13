"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  CircleAlert,
  MapPin,
  Pizza,
  RefreshCw,
  Store,
} from "lucide-react"

import { getVendorName } from "@/lib/vendor"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import PremiumBadge from "@/components/shared/premium-badge"

const API_URL = process.env.NEXT_PUBLIC_API_URL

type MenuItem = {
  _id: string
  name: string
  category: string
  price: number
  image: string
  location: string
  vendorName: string
  businessName?: string
  vendorBusinessName?: string
  vendorPremium?: boolean
  description?: string
}

export default function FeaturedMenu() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    const loadItems = async () => {
      setLoading(true)
      setError("")

      try {
        const response = await fetch(`${API_URL}/menu/featured`, {
          cache: "no-store",
        })

        if (!response.ok) {
          throw new Error("Failed to load featured items.")
        }

        const data = (await response.json()) as MenuItem[]

        if (cancelled) return

        setItems(Array.isArray(data) ? data : [])
      } catch (loadError) {
        if (cancelled) return

        setItems([])
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load featured items."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadItems()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return (
    <section className="bg-[#fdf7ee] py-16 sm:py-20 dark:bg-[#14100e]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#e8452c] uppercase dark:text-orange-400">
              Featured menu
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Fresh from our vendors.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              A hand-picked selection of pizzas that are ready to order right
              now.
            </p>
          </div>

          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/menu" />}
            className="rounded-full"
          >
            See full menu
            <ArrowRight className="size-4" />
          </Button>
        </div>

        {loading ? (
          <FeaturedSkeleton />
        ) : error ? (
          <Card className="mt-10 rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
            <CardContent className="flex flex-col items-center px-6 py-12 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <CircleAlert className="size-7" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                We could not load featured items
              </h3>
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
          <Card className="mt-10 rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
            <CardContent className="flex flex-col items-center px-6 py-12 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
                <Pizza className="size-7" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                No featured pizzas yet
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Approved menu items will show up here. In the meantime, take a
                look at the full menu.
              </p>
              <Button
                nativeButton={false}
                render={<Link href="/menu" />}
                className="mt-5 rounded-full bg-[#e8452c] px-5 font-semibold text-white hover:bg-[#d13a23]"
              >
                Browse Menu
                <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <FeaturedCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function FeaturedCard({ item }: { item: MenuItem }) {
  return (
    <Card className="group h-full gap-0 overflow-hidden rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-lg dark:bg-[#211a16] dark:ring-white/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Pizza className="size-8" />
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400"
            >
              {item.category}
            </Badge>
            {item.vendorPremium && <PremiumBadge />}
          </div>
          <span className="text-base font-semibold text-[#e8452c] dark:text-orange-400">
            ৳{item.price}
          </span>
        </div>

        <h3 className="text-lg leading-snug font-semibold tracking-tight">
          {item.name}
        </h3>

        <div className="mt-auto space-y-2 pt-1 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
            <span className="truncate">{item.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Store className="size-4 shrink-0 text-[#e8452c] dark:text-orange-400" />
            <span className="truncate">
              {getVendorName(item, item.vendorName)}
            </span>
          </p>
        </div>
      </CardContent>

      <CardFooter className="rounded-b-2xl border-t bg-transparent p-4">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={`/menu/${item._id}`} />}
          className="h-10 w-full rounded-full font-medium"
        >
          View Details
          <ArrowRight className="size-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}

function FeaturedSkeleton() {
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10"
        >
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
      ))}
    </div>
  )
}
