import { Users } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"

export default function ManageUsersPage() {
  return (
    <EmptyPanel
      icon={Users}
      title="No users to show"
      description="Customer, vendor and admin accounts will appear here for review."
    />
  )
}
