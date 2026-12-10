"use client"

import { authClient } from "@/lib/auth-client"

export function getUserFromClient() {
    const { data: session, isPending, error, refetch } =
        authClient.useSession()

    return {
        user: session?.user ?? null,
        session,
        isPending,
        error,
        refetch,
    }
}