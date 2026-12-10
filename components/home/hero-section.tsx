"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Check } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const highlights = ["Fresh ingredients", "Fast delivery", "Made to order"]

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#14100e]">
      <Image
        src="/home/hero-pizza.jpg"
        alt="A freshly baked pizza on a wooden table"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/30" />

      <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-center px-4 py-20 sm:px-6 lg:min-h-[640px]">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs font-semibold tracking-[0.2em] text-orange-300 uppercase"
          >
            PizzaHub
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Real pizza, hot from the oven to your door.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
          >
            Hand-stretched dough, a slow-simmered sauce, and toppings you can
            actually taste. Order in a few clicks and we will bring it over
            while it is still warm.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8"
          >
            <Link
              href="/menu"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 rounded-full bg-[#e8452c] px-7 text-base font-semibold text-white shadow-sm shadow-orange-900/30 hover:bg-[#d13a23]"
              )}
            >
              Explore Pizza Menu
            </Link>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75"
          >
            {highlights.map((highlight) => (
              <li key={highlight} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-orange-300" />
                {highlight}
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  )
}
