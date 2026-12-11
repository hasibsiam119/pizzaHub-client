import Link from "next/link"
import { CircleAlert, Pizza } from "lucide-react"

import ItemDetails, { type MenuItem } from "@/components/menu/item-details"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type MenuDetailsPageProps = {
  params: Promise<{ id: string }>
}

const errorMessages = {
  invalid: {
    title: "Invalid menu item",
    description:
      "This menu item link is not valid. It may have been copied incorrectly.",
    icon: CircleAlert,
  },
  unavailable: {
    title: "Pizza not available",
    description:
      "This pizza has been removed or is currently unavailable. Take a look at the rest of the menu for something else.",
    icon: Pizza,
  },
  failed: {
    title: "Something went wrong",
    description:
      "We could not load this pizza right now. Please try again in a moment.",
    icon: CircleAlert,
  },
} as const

type ErrorType = keyof typeof errorMessages

export default async function MenuDetailsPage({
  params,
}: MenuDetailsPageProps) {
  const { id } = await params

  let item: MenuItem | null = null
  let errorType: ErrorType = "failed"

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/menu/${encodeURIComponent(id)}`,
      { cache: "no-store" }
    )

    if (res.ok) {
      item = (await res.json()) as MenuItem
    } else if (res.status === 400) {
      errorType = "invalid"
    } else if (res.status === 404) {
      errorType = "unavailable"
    }
  } catch (error) {
    console.error(error)
  }

  if (!item) {
    return <MenuMessage type={errorType} />
  }

  if (item.isActive === false || (item.status && item.status !== "approved")) {
    return <MenuMessage type="unavailable" />
  }

  return <ItemDetails key={item._id} item={item} />
}

function MenuMessage({ type }: { type: ErrorType }) {
  const { title, description, icon: Icon } = errorMessages[type]

  return (
    <main className="bg-[#fdf7ee] px-4 py-16 sm:py-24 dark:bg-[#14100e]">
      <div className="mx-auto max-w-lg">
        <Card className="items-center gap-0 rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <span className="flex size-14 items-center justify-center rounded-full bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
            <Icon className="size-7" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/menu" />}
            className="mt-6 rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
          >
            Browse menu
          </Button>
        </Card>
      </div>
    </main>
  )
}
