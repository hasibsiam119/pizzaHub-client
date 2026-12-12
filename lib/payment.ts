const SERVER_URL = process.env.NEXT_PUBLIC_API_URL
export const checkoutVerify = async (sessionId: string) => {
    const response = await fetch(`${SERVER_URL}/payments/checkout-verify`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionId }),
    });

    return response.json();
};

