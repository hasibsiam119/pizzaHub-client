
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
const client = new MongoClient(process.env.BETTER_AUTH_DB_URL as string);
const db = client.db("pizzahub");

export const auth = betterAuth({
    //...other options
    emailAndPassword: {
        enabled: true,
    },
    user: {
        additionalFields: {
            role: {
                type: ["customer", "vendor", "admin"],
                required: true,
                input: true,
            },
            premium: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false, // security: যাতে কেউ API কল করে নিজেকে premium বানাতে না পারে
            },
            businessName: {
                type: "string",
                required: false,
                defaultValue: "",
                input: true,
            },
        },
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            mapProfileToUser: () => ({ role: "customer" }),
        },
    },


    plugins: [jwt()],

    session: {
        cookieCache: {
            enabled: true,
            strategy: "jwt",
            maxAge: 7 * 24 * 60 * 60, // 7 days
        },
    },


    database: mongodbAdapter(db),
});
