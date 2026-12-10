
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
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
        },
    },

    database: mongodbAdapter(db),
});