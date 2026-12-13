import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  PlusCircle,
  ShoppingBag,
  UserRound,
  Users,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react"

export type Role = "customer" | "vendor" | "admin"

export type NavItem = {
  id: string
  label: string
  href: string
  icon: LucideIcon
}

export const navItems: Record<Role, NavItem[]> = {
  vendor: [
    {
      id: "overview",
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "add-menu-item",
      label: "Add Menu Item",
      href: "/dashboard/add-menu-item",
      icon: PlusCircle,
    },
    {
      id: "my-menu-items",
      label: "My Menu Items",
      href: "/dashboard/my-menu-items",
      icon: UtensilsCrossed,
    },
    {
      id: "customer-orders",
      label: "Customer Orders",
      href: "/dashboard/customer-orders",
      icon: ClipboardList,
    },
    {
      id: "subscription",
      label: "Subscription",
      href: "/dashboard/subscription",
      icon: CreditCard,
    },
    {
      id: "profile",
      label: "Profile Settings",
      href: "/dashboard/profile",
      icon: UserRound,
    },
  ],
  customer: [
    {
      id: "overview",
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "my-orders",
      label: "My Orders",
      href: "/dashboard/my-orders",
      icon: ShoppingBag,
    },
    {
      id: "profile",
      label: "Profile Settings",
      href: "/dashboard/profile",
      icon: UserRound,
    },
  ],
  admin: [
    {
      id: "overview",
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "manage-users",
      label: "Manage Users",
      href: "/dashboard/manage-users",
      icon: Users,
    },
    {
      id: "manage-menu-items",
      label: "Manage Menu Items",
      href: "/dashboard/manage-menu-items",
      icon: UtensilsCrossed,
    },
    {
      id: "transactions",
      label: "Transactions",
      href: "/dashboard/transactions",
      icon: Wallet,
    },
    {
      id: "profile",
      label: "Profile Settings",
      href: "/dashboard/profile",
      icon: UserRound,
    },
  ],
}

export function getRole(role?: string | null): Role {
  if (role === "vendor" || role === "admin") return role
  return "customer"
}
