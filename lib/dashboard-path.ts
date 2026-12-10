// Each role has its own dashboard area. Update these paths here if the
// dashboard routes change.
export function getDashboardPath(role?: string | null) {
  switch (role) {
    case "vendor":
      return "/vendor/dashboard"
    case "admin":
      return "/admin/dashboard"
    default:
      return "/customer/dashboard"
  }
}
