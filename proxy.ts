import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

const roleRoutes: Record<string, string[]> = {
    vendor: [
        "/dashboard/add-menu-item",
        "/dashboard/my-menu-items",
        "/dashboard/customer-orders",
        "/dashboard/subscription",
    ],
    customer: ["/dashboard/my-orders"],
    admin: [
        "/dashboard/manage-users",
        "/dashboard/manage-menu-items",
        "/dashboard/transactions",
    ],
}

export async function proxy(request: NextRequest) {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session) {
        return NextResponse.redirect(new URL("/sign-in", request.url))
    }

    const role = (session.user as { role?: string }).role
    const { pathname } = request.nextUrl

    for (const [allowedRole, routes] of Object.entries(roleRoutes)) {
        const matched = routes.some((route) => pathname.startsWith(route))

        if (matched && role !== allowedRole) {
            return NextResponse.redirect(new URL("/dashboard", request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/menu/:id", "/dashboard/:path*", "/checkout/:path*"],
}