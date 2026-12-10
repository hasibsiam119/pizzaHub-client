"use client"

import { motion } from "framer-motion"
import { ChefHat, CreditCard, Leaf, Timer } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

const benefits = [
  {
    icon: Leaf,
    title: "Fresh ingredients",
    description:
      "Dough made daily and topped with ingredients we are happy to serve.",
  },
  {
    icon: Timer,
    title: "Fast delivery",
    description:
      "Your order goes from the oven to your door while it is still hot.",
  },
  {
    icon: ChefHat,
    title: "Made to order",
    description:
      "Every pizza is built when you order it, never sitting under a lamp.",
  },
  {
    icon: CreditCard,
    title: "Simple ordering",
    description: "A clear menu, a quick checkout, and no surprises at the end.",
  },
]

export default function WhyChooseUs() {
  return (
    <section className="bg-[#fdf7ee] py-16 sm:py-20 dark:bg-[#14100e]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#e8452c] uppercase dark:text-orange-400">
            Why choose us
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            A better slice, every time.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            We keep the menu focused on what we do well: honest pizza, a warm
            oven, and a delivery that does not make you wait.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon

            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <Card className="h-full rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
                  <CardContent className="p-6">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-[#e8452c]/10 text-[#e8452c] dark:bg-[#e8452c]/15 dark:text-orange-400">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
