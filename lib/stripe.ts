import "server-only"

import Stripe from "stripe"

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

// The Stripe price used for the Premium vendor plan checkout.
export const CHECKOUT_PRICE_ID = "price_1UlUlNFex9BODz2eJctBi74L"
