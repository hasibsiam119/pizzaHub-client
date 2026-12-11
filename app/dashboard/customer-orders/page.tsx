import { ClipboardList } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"

export default function CustomerOrdersPage() {
  return (
    <EmptyPanel
      icon={ClipboardList}
      title="No customer orders yet"
      description="Incoming orders will appear here as customers order from your menu."
    />
  )
}
