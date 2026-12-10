"use client"

import { motion } from "framer-motion"
import { Bike, ShoppingBag, UtensilsCrossed } from "lucide-react"

const steps = [
  {
    icon: UtensilsCrossed,
    title: "Pick your pizza",
    description:
      "Open the menu, choose a size, and add your favorites to the cart.",
  },
  {
    icon: ShoppingBag,
    title: "Place your order",
    description:
      "Check out with your delivery details. It takes less than a minute.",
  },
  {
    icon: Bike,
    title: "Enjoy it hot",
    description:
      "We bake, box, and send it your way. All that is left is the first slice.",
  },
]

export default function HowItWorks() {
  return (
    <section className="bg-white py-16 sm:py-20 dark:bg-[#191210]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#e8452c] uppercase dark:text-orange-400">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Three steps to a hot pizza.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            No long forms and no guesswork. Ordering from PizzaHub stays simple
            from the first click to the last slice.
          </p>
        </div>

        <div className="mt-10 grid gap-8 sm:gap-10 lg:mt-12 lg:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon

            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-12 items-center justify-center rounded-full bg-[#e8452c] text-lg font-semibold text-white">
                    {index + 1}
                  </span>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#fdf7ee] text-[#e8452c] ring-1 ring-black/5 dark:bg-[#211a16] dark:text-orange-400 dark:ring-white/10">
                    <Icon className="size-5" />
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
