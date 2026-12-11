import Link from "next/link"
import { ArrowRight, ShoppingBag } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"
import { Button } from "@/components/ui/button"

export default function MyOrdersPage() {
  return (
    <EmptyPanel
      icon={ShoppingBag}
      title="No orders yet"
      description="Your PizzaHub orders will appear here after your first checkout."
      action={
        <Button
          nativeButton={false}
          render={<Link href="/menu" />}
          className="rounded-full bg-[#e8452c] px-5 font-semibold text-white hover:bg-[#d13a23]"
        >
          Browse Menu
          <ArrowRight className="size-4" />
        </Button>
      }
    />
  )
}
