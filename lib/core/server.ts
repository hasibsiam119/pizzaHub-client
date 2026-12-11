// path to your Better Auth server instance
import { headers } from "next/headers";
import { auth } from "../auth";

export const getSession = async () => {
    'use server'
    const session = await auth.api.getSession({
        headers: await headers()
    })
    return session
}
