import { createAuthClient } from "better-auth/client";

function serverBaseUrl(): string {
    return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
        /\/$/,
        "",
    );
}

function createConfiguredClient(baseURL: string) {
    return createAuthClient({
        baseURL,
        basePath: "/api/auth",
    });
}

type AuthClient = ReturnType<typeof createConfiguredClient>;

let browserClient: AuthClient | null = null; // singleton instance of the auth client for the browser
let browserOrigin: string | null = null; // e.g., localhost:3000, https://example.com

export function getAuthClient(): AuthClient {
    if (typeof window !== "undefined") {
        const origin = window.location.origin;

        if (!browserClient || browserOrigin !== origin) {
            browserClient = createConfiguredClient(origin);
            browserOrigin = origin;
        }

        return browserClient;
    }

    return createConfiguredClient(serverBaseUrl());
}
