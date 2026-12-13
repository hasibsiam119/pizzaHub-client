"use client"

import { useEffect } from "react"
import Link from "next/link"
import { RefreshCw, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function Error({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    // Keep the original error available for debugging in the browser console.
    console.error(error)
  }, [error])

  return (
    <main className="bg-[#fdf7ee] px-4 py-16 sm:py-24 dark:bg-[#14100e]">
      <div className="mx-auto max-w-lg">
        <Card className="items-center gap-0 rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
          <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <TriangleAlert className="size-7" />
          </span>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
            Something went wrong.
          </h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            We hit an unexpected error while loading this page. Try again, or
            head back to the menu if the problem keeps happening.
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              type="button"
              onClick={() => retry()}
              className="rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/menu" />}
              className="rounded-full px-6"
            >
              Browse menu
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}
