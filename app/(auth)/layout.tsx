import Image from "next/image"
import { Check } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="bg-[#fdf7ee] dark:bg-[#14100e]">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1600px] lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[1.05fr_1fr]">
        {/* Food photography panel */}
        <section className="relative hidden overflow-hidden lg:block">
          <Image
            src="/auth/pizza-oven.jpg"
            alt="A freshly baked cheese pizza topped with tomatoes and rosemary"
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

          <div className="absolute inset-x-0 bottom-80 p-10 xl:p-14">
            <p className="text-xs font-semibold tracking-[0.2em] text-orange-300 uppercase">
              PizzaHub
            </p>
            <h2 className="mt-3 max-w-md text-4xl font-semibold tracking-tight text-white xl:text-5xl">
              Made fresh. Delivered with care.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/80">
              Honest ingredients, pizza straight from the oven, and a warm box
              at your door.
            </p>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-orange-300" />
                Fresh ingredients
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-orange-300" />
                Fast delivery
              </span>
            </div>
          </div>
        </section>

        {/* Form panel */}
        <section className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </main>
  )
}
