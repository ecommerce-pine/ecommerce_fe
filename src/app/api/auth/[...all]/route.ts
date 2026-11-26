import { auth } from "@/lib/auth/auth";
import { toNextJsHandler } from "better-auth/next-js";

/**
 * all auth routes will be handled by this file, including:
 * - /api/auth/sign-up
 * - /api/auth/sign-in
 * - /api/auth/sign-out
 * - /api/auth/verify-email
 * - /api/auth/forgot-password
 * - /api/auth/reset-password
 * - /api/auth/me
 * ...
 */
export const { GET, POST } = toNextJsHandler(auth);
