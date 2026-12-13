import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Pizza } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Page not found — PizzaHub",
  description:
    "The page you are looking for does not exist. Head back to the PizzaHub menu.",
}

export default function NotFound() {
  return (
    <main className="bg-[#fdf7ee] px-4 py-16 sm:py-24 dark:bg-[#14100e]">
      <div className="mx-auto max-w-lg">
        <Card className="items-center gap-0 rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <span className="flex size-14 items-center justify-center rounded-full bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
            <Pizza className="size-7" />
          </span>

          <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-[#e8452c] uppercase dark:text-orange-400">
            404 — Page not found
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            This slice went missing.
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            The page you are looking for was moved, removed, or never existed.
            Let&apos;s get you back to the good stuff.
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              nativeButton={false}
              render={<Link href="/menu" />}
              className="rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
            >
              Browse menu
              <ArrowRight className="size-4" />
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/" />}
              className="rounded-full px-6"
            >
              Back to home
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}
