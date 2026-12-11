import { CreditCard } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"

export default function SubscriptionPage() {
  return (
    <EmptyPanel
      icon={CreditCard}
      title="No active subscription"
      description="Your vendor plan, billing cycle and payment details will appear here."
    />
  )
}
