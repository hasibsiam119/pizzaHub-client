"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowLeft,
  Crown,
  MapPin,
  Pizza,
  ShoppingBag,
  Store,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import OrderDialog from "@/components/menu/order-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export type MenuItem = {
  _id: string
  name: string
  category: string
  price: number
  image?: string
  images?: string[]
  location: string
  vendorId?: string
  vendorName: string
  vendorPremium?: boolean
  status?: string
  isActive?: boolean
  description?: string
}

type ItemDetailsProps = {
  item: MenuItem
}

export default function ItemDetails({ item }: ItemDetailsProps) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const role = (session?.user as { role?: string } | null)?.role

  // Cover image first, then any extra images, without duplicates.
  // Old items without an `images` field still work.
  const images = [
    ...new Set(
      [item.image, ...(item.images ?? [])].filter(
        (url): url is string => Boolean(url)
      )
    ),
  ]

  const [activeImage, setActiveImage] = useState(images[0] ?? "")
  const [orderOpen, setOrderOpen] = useState(false)

  const handleOrderNow = () => {
    if (isPending) return

    if (!session?.user) {
      toast.error("Please sign in as a pizza lover to place an order.")
      router.push("/sign-in")
      return
    }

    if (role && role !== "customer") {
      toast.error("Only pizza lovers can place orders.")
      return
    }

    setOrderOpen(true)
  }

  return (
    <main className="bg-[#fdf7ee] py-8 sm:py-12 dark:bg-[#14100e]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-[#e8452c] dark:hover:text-orange-400"
        >
          <ArrowLeft className="size-4" />
          Back to menu
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
          {/* Image gallery */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted shadow-sm ring-1 ring-black/5 sm:aspect-[4/3] lg:aspect-square dark:ring-white/10">
              {activeImage ? (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeImage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activeImage}
                      alt={item.name}
                      fill
                      priority
                      unoptimized
                      sizes="(min-width: 1024px) 55vw, 100vw"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <Pizza className="size-12" />
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((image, index) => {
                  const isActive = image === activeImage

                  return (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(image)}
                      aria-label={`View image ${index + 1} of ${item.name}`}
                      aria-pressed={isActive}
                      className={cn(
                        "relative aspect-square overflow-hidden rounded-xl bg-muted transition-all focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                        isActive
                          ? "ring-2 ring-[#e8452c] ring-offset-2 ring-offset-[#fdf7ee] dark:ring-orange-400 dark:ring-offset-[#14100e]"
                          : "opacity-70 ring-1 ring-black/5 hover:opacity-100 dark:ring-white/10"
                      )}
                    >
                      <Image
                        src={image}
                        alt=""
                        fill
                        unoptimized
                        sizes="120px"
                        className="object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </motion.div>

          {/* Item information */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:sticky lg:top-24"
          >
            <Card className="gap-0 rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
              <CardContent className="p-6 sm:p-8">
                <Badge
                  variant="secondary"
                  className="bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400"
                >
                  {item.category}
                </Badge>

                <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                  {item.name}
                </h1>

                {item.description && (
                  <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                )}

                <div className="mt-6 flex items-end justify-between gap-4 border-t pt-6">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.15em] text-muted-foreground uppercase">
                      Price
                    </p>
                    <p className="mt-1 text-3xl font-semibold text-[#e8452c] dark:text-orange-400">
                      ৳{item.price}
                    </p>
                  </div>
                  <p className="text-right text-xs leading-relaxed text-muted-foreground">
                    Freshly made
                    <br />
                    to order
                  </p>
                </div>

                <Button
                  type="button"
                  size="lg"
                  onClick={handleOrderNow}
                  className="mt-6 h-12 w-full rounded-full bg-[#e8452c] text-base font-semibold text-white shadow-sm shadow-orange-900/20 hover:bg-[#d13a23]"
                >
                  <ShoppingBag className="size-5" />
                  Order Now
                </Button>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#fdf7ee] p-4 ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
                    <div className="flex items-center gap-2 text-[#e8452c] dark:text-orange-400">
                      <Store className="size-4" />
                      <p className="text-xs font-semibold tracking-[0.12em] uppercase">
                        Vendor
                      </p>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold">{item.vendorName}</p>
                      {item.vendorPremium && (
                        <Badge
                          variant="secondary"
                          className="bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
                        >
                          <Crown className="size-3" />
                          Pro
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#fdf7ee] p-4 ring-1 ring-black/5 dark:bg-[#14100e] dark:ring-white/10">
                    <div className="flex items-center gap-2 text-[#e8452c] dark:text-orange-400">
                      <MapPin className="size-4" />
                      <p className="text-xs font-semibold tracking-[0.12em] uppercase">
                        Location
                      </p>
                    </div>
                    <p className="mt-2 text-sm font-semibold">
                      {item.location}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {orderOpen && (
        <OrderDialog item={item} open={orderOpen} onOpenChange={setOrderOpen} />
      )}
    </main>
  )
}
