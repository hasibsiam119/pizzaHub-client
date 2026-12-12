import type { Metadata } from "next"

import HeroSection from "@/components/home/hero-section"
import WhyChooseUs from "@/components/home/why-choose-us"
import HowItWorks from "@/components/home/how-it-works"
import FeaturedMenu from "@/components/home/featured-menu"
import PizzaCategories from "@/components/PizzaCategories"

export const metadata: Metadata = {
  title: "PizzaHub — Fresh pizza, delivered hot",
  description:
    "Hand-stretched dough, fresh toppings, and fast delivery. Explore the PizzaHub menu and order your next favorite pizza.",
}

export default function Page() {
  return (
    <>
      <HeroSection />
      
      <FeaturedMenu />
      <PizzaCategories />
      <WhyChooseUs></WhyChooseUs>
      <HowItWorks></HowItWorks>
    </>
  )
}
