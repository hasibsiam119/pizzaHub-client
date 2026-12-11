import { Wallet } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"

export default function TransactionsPage() {
  return (
    <EmptyPanel
      icon={Wallet}
      title="No transactions yet"
      description="Platform payments, vendor payouts and refunds will appear here."
    />
  )
}
