import { vi } from "vitest";

/**
 * Tests run against a separate database (TEST_DATABASE_URL, default: the local
 * dev server's "csa_test" database) and never touch development data.
 */
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgresql://csa:csa@localhost:5455/csa_test";
process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret-12";
process.env.BETTER_AUTH_URL = "http://localhost:3000";
// Exercise the local upload path in tests, in a temporary folder.
process.env.CMS_LOCAL_UPLOAD_DIR = `${process.env.TMPDIR ?? "/tmp"}/csa-test-uploads`;
delete process.env.BLOB_READ_WRITE_TOKEN;

/** The user the mocked session belongs to; tests set it with signInAs(). */
export const session: { userId: string | null } = { userId: null };

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidatePath: vi.fn(), revalidateTag: vi.fn(), cacheTag: vi.fn(), cacheLife: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
  permanentRedirect: (to: string) => {
    throw new Error(`PERMANENT_REDIRECT:${to}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: async () => (session.userId ? { user: { id: session.userId }, session: {} } : null),
      changePassword: async () => ({}),
    },
  },
}));
