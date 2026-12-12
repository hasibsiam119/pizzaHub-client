// path to your Better Auth server instance
import { headers } from "next/headers";
import { auth } from "../auth";

export const getSession = async (options?: { disableCookieCache?: boolean }) => {
    'use server'
    const session = await auth.api.getSession({
        headers: await headers(),
        query: options?.disableCookieCache ? { disableCookieCache: true } : undefined,
    })
    return session
}
