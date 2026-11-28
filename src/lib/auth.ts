import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";

/**
 * Admin authentication (Better Auth): email + password, sessions stored in the
 * database, no public sign-up. Accounts are created by a Super Admin in
 * /admin/users or with `npm run admin:create`.
 */
export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : [],
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },
  session: {
    expiresIn: 60 * 60 * 12, // 12 hours
    updateAge: 60 * 60, // refresh the expiry at most hourly
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    // Login attempts: at most 5 per 5 minutes per IP address.
    customRules: { "/sign-in/email": { window: 300, max: 5 } },
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, input: false, defaultValue: "VIEWER" },
      disabled: { type: "boolean", required: false, input: false, defaultValue: false },
    },
  },
  databaseHooks: {
    session: {
      create: {
        // Disabled accounts cannot start new sessions.
        before: async (session) => {
          const user = await db.user.findUnique({ where: { id: session.userId }, select: { disabled: true } });
          if (!user || user.disabled) return false;
          return { data: session };
        },
      },
    },
  },
  plugins: [nextCookies()],
});
