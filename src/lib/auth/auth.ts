import { betterAuth } from "better-auth";
import { bearer } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { Pool } from "pg";

const pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432", 10),
    user: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "ecommerce",
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

export const auth = betterAuth({
    database: pool,
    /**
     * automatically set cookie when sign in or sign up, and read cookie when request comes in
     * plugins must be set in order to use the auth middleware in Next.js
     */
    plugins: [bearer(), nextCookies()],
    emailAndPasswords: {
        enable: true,
        requireEmailVerification: true,
    },
    secret: process.env.BETTER_AUTH_SECRET || "",
    baseUrl: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    basePath: "/api/auth",
    session: {
        /**
         * 7 days - after 7 days, the session will be expired and the user will need to login again
         */
        expiresIn: 60 * 60 * 24 * 7,
        /**
         * 1 day - after 1 day, the session will be updated with a new expiration date, so the user will stay logged in as long as they are active.
         * After 1 week, user will login again
         */
        updateAge: 60 * 60 * 24,
    },
});
