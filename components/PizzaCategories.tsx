import Link from "next/link"
import {
  Beef,
  CupSoda,
  Leaf,
  Pizza,
  Sandwich,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { Card } from "@/components/ui/card"
import { pizzaCategories, type PizzaCategory } from "@/lib/categories"

const categoryIcons: Record<PizzaCategory, LucideIcon> = {
  "Classic Pizzas": Pizza,
  "Vegetarian Pizzas": Leaf,
  "Meat Lovers": Beef,
  "Specialty / Gourmet Pizzas": Sparkles,
  "Sides & Appetizers": Sandwich,
  "Beverages & Desserts": CupSoda,
}

export default function PizzaCategories() {
  return (
    <section className="bg-white py-16 sm:py-20 dark:bg-[#191210]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#e8452c] uppercase dark:text-orange-400">
            Pizza categories
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            What are you craving today?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Pick a category and jump straight to the pizzas, sides and drinks
            that match your mood.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {pizzaCategories.map((category) => {
            const Icon = categoryIcons[category]

            return (
              <Link
                key={category}
                href={`/menu?category=${encodeURIComponent(category)}`}
                className="group rounded-2xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Card className="h-full items-center gap-0 rounded-2xl border-0 bg-[#fdf7ee] px-4 py-6 text-center shadow-sm ring-1 ring-black/5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg dark:bg-[#211a16] dark:ring-white/10">
                  <span className="flex size-12 items-center justify-center rounded-full bg-[#e8452c]/10 text-[#e8452c] transition-colors group-hover:bg-[#e8452c] group-hover:text-white dark:bg-[#e8452c]/15 dark:text-orange-400 dark:group-hover:text-white">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-4 text-sm leading-snug font-semibold tracking-tight">
                    {category}
                  </h3>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
