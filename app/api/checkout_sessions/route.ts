import { NextResponse } from 'next/server'
import { headers } from 'next/headers'


import { stripe } from '@/lib/stripe';
import { getSession } from '@/lib/core/server';



export async function POST() {
    try {
        const headersList = await headers()
        const origin = headersList.get('origin') ?? 'http://localhost:3000'
        const userSession = await getSession()
        const user = userSession?.user

        if (!user) {
            return NextResponse.redirect(
                new URL('/sign-in?redirect=/checkout', origin),
                303,
            )
        }

        // Create Checkout Sessions from body params.
        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    // Provide the exact Price ID (for example, price_1234) of the product you want to sell
                    price: 'price_1UlUlNFex9BODz2eJctBi74L',
                    quantity: 1,
                },
            ],
            mode: 'payment',
            customer_email: user.email,
            metadata:{
                userId: user.id
            },
            success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
            integration_identifier: 'pizzahub_Web_001',
        });
        return NextResponse.redirect(session.url as string, 303)
    } catch (err) {
        const error = err instanceof Error ? err: new Error(String(err))
        return NextResponse.json(
            { error: error.message },
            { status:500 }
        )
    }
}