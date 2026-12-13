const SERVER_URL = process.env.NEXT_PUBLIC_API_URL

export const checkoutVerify = async (sessionId: string) => {
    const response = await fetch(`${SERVER_URL}/payments/checkout-verify`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionId }),
        cache: "no-store",
    });

    if (!response.ok) {
        let message = "We could not verify this payment.";

        try {
            const data = (await response.json()) as { message?: string; msg?: string };
            message = data.message || data.msg || message;
        } catch {
            // Keep the friendly fallback when the response has no JSON body.
        }

        throw new Error(message);
    }

    return response.json();
};
