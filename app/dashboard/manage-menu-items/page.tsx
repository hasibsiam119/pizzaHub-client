import { UtensilsCrossed } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"

export default function ManageMenuItemsPage() {
  return (
    <EmptyPanel
      icon={UtensilsCrossed}
      title="No menu items to review"
      description="Vendor menu submissions will appear here for approval and management."
    />
  )
}
