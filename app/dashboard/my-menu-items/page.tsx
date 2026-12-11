import Link from "next/link"
import { PlusCircle, UtensilsCrossed } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"
import { Button } from "@/components/ui/button"

export default function MyMenuItemsPage() {
  return (
    <EmptyPanel
      icon={UtensilsCrossed}
      title="Your menu is empty"
      description="Add your first pizza to start building the menu customers will see."
      action={
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/add-menu-item" />}
          className="rounded-full bg-[#e8452c] px-5 font-semibold text-white hover:bg-[#d13a23]"
        >
          <PlusCircle className="size-4" />
          Add Menu Item
        </Button>
      }
    />
  )
}
