// Every signed-in user shares one dashboard route. The dashboard itself
// detects the user's role from the Better Auth session.
export function getDashboardPath() {
  return "/dashboard"
}
