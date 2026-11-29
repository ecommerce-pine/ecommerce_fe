import { betterAuth } from "better-auth";
import { bearer } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { Pool } from "pg";
import { v7 as uuidv7 } from "uuid";
import {
    sendPasswordResetEmail,
    sendVerificationEmail,
} from "./send-auth-email";

function getAppUrl(): string {
    const raw =
        process.env.BETTER_AUTH_APP_URL ||
        process.env.NEXT_PUBLIC_APP_URL ||
        "http://localhost:3000";
    const root = raw.trim().replace(/\/+$/, ""); // Remove trailing slashes

    return root;
}

const appUrl = getAppUrl();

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
    user: {
        fields: {
            emailVerified: "email_verified",
            createdAt: "created_at",
            updatedAt: "updated_at",
        },
    },
    session: {
        fields: {
            expiresAt: "expires_at",
            createdAt: "created_at",
            updatedAt: "updated_at",
            ipAddress: "ip_address",
            userAgent: "user_agent",
            userId: "user_id",
        },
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
    account: {
        fields: {
            accountId: "account_id",
            providerId: "provider_id",
            userId: "user_id",
            accessToken: "access_token",
            refreshToken: "refresh_token",
            idToken: "id_token",
            accessTokenExpiresAt: "access_token_expires_at",
            refreshTokenExpiresAt: "refresh_token_expires_at",
            createdAt: "created_at",
            updatedAt: "updated_at",
        },
    },
    verification: {
        fields: {
            expiresAt: "expires_at",
            createdAt: "created_at",
            updatedAt: "updated_at",
        },
    },
    /**
     * automatically set cookie when sign in or sign up, and read cookie when request comes in
     * plugins must be set in order to use the auth middleware in Next.js
     */
    plugins: [bearer(), nextCookies()],
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
        sendResetPassword: async ({ user, token }) => {
            const resetPasswordUrl = `${appUrl}/auth/reset-password?token=${encodeURIComponent(token)}`;
            await sendPasswordResetEmail(
                user.email,
                user.name || "",
                resetPasswordUrl,
            );
        },
    },
    emailVerification: {
        sendOnSignUp: true,
        autoSignInAfterVerification: false,
        expiresIn: 60 * 60 * 24, // 1 day
        sendVerificationEmail: async ({ user, token }) => {
            const verificationUrl = `${appUrl}/auth/verify-email?token=${encodeURIComponent(token)}`;
            await sendVerificationEmail(
                user.email,
                user.name || "",
                verificationUrl,
            );
        },
    },
    secret: process.env.BETTER_AUTH_SECRET || "",
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    basePath: "/api/auth",
    advanced: {
        database: {
            generateId: () => uuidv7(),
        },
    },
});
