import Link from "next/link"
import { ArrowRight, CreditCard } from "lucide-react"

import EmptyPanel from "@/components/dashboard/empty-panel"
import { Button } from "@/components/ui/button"

export default function SubscriptionPage() {
  return (
    <EmptyPanel
      icon={CreditCard}
      title="No active subscription"
      description="The Free plan includes up to 3 active menu items. Upgrade to Premium for unlimited listings."
      action={
        <Button
          nativeButton={false}
          render={<Link href="/checkout" />}
          className="rounded-full bg-[#e8452c] px-5 font-semibold text-white hover:bg-[#d13a23]"
        >
          Upgrade to Premium
          <ArrowRight className="size-4" />
        </Button>
      }
    />
  )
}
