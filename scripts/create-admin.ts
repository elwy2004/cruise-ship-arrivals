/**
 * Creates a Super Admin account.
 *
 *   npm run admin:create -- --email you@example.com --name "Your Name"
 *
 * The password is typed at a hidden prompt (or piped on stdin), so it never
 * appears in shell history or in this repository. Running it for an existing
 * email resets that user's password and makes them an active Super Admin,
 * which doubles as the account-recovery procedure.
 *
 *   npm run admin:create -- --email you@example.com --name "Your Name" --link
 *
 * With --link no password is asked for: it prints a one-time link (valid 24
 * hours) where that person chooses their own password in the browser. An
 * existing account keeps its password until the link is used.
 */
import "dotenv/config";
import { createInterface } from "node:readline";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";
import { SETUP_LINK_HOURS, createSetupToken } from "../src/cms/setup-link";

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function readPassword(prompt: string): Promise<string> {
  if (!process.stdin.isTTY) {
    // Piped input, e.g. from a secrets manager.
    const chunks: Buffer[] = [];
    for await (const c of process.stdin) chunks.push(c as Buffer);
    return Buffer.concat(chunks).toString().trim();
  }
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput.bind(rl);
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => write(s.startsWith(prompt) ? prompt : "");
    rl.question(prompt, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const name = arg("name")?.trim() || email?.split("@")[0];
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Usage: npm run admin:create -- --email you@example.com --name "Your Name"');
    process.exit(1);
  }
  if (process.argv.includes("--link")) return createLink(email, name!);
  const password = await readPassword("Password (at least 12 characters): ");
  if (password.length < 12 || password.length > 128) {
    console.error("The password must be 12 to 128 characters long. Nothing was changed.");
    process.exit(1);
  }
  if (process.stdin.isTTY) {
    const again = await readPassword("Repeat the password: ");
    if (again !== password) {
      console.error("The passwords do not match. Nothing was changed.");
      process.exit(1);
    }
  }

  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    const hash = await hashPassword(password);
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      await db.$transaction([
        db.user.update({ where: { id: existing.id }, data: { role: "SUPER_ADMIN", disabled: false } }),
        db.account.deleteMany({ where: { userId: existing.id, providerId: "credential" } }),
        db.account.create({ data: { id: crypto.randomUUID(), accountId: existing.id, providerId: "credential", userId: existing.id, password: hash } }),
        db.session.deleteMany({ where: { userId: existing.id } }),
      ]);
      await db.activityLog.create({ data: { action: "reset-password", entityType: "user", entityId: existing.id, summary: `${email}: password reset and Super Admin restored from the command line` } });
      console.log(`Updated ${email}: active Super Admin with the new password. Existing sessions were signed out.`);
    } else {
      const id = crypto.randomUUID();
      await db.$transaction([
        db.user.create({ data: { id, name: name!, email, role: "SUPER_ADMIN", emailVerified: true } }),
        db.account.create({ data: { id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash } }),
      ]);
      await db.activityLog.create({ data: { action: "create", entityType: "user", entityId: id, summary: `${email} created as Super Admin from the command line` } });
      console.log(`Created Super Admin ${email}. Sign in at /admin/login.`);
    }
  } finally {
    await db.$disconnect();
  }
}

async function createLink(email: string, name: string) {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    let user = await db.user.findUnique({ where: { email } });
    if (user) {
      user = await db.user.update({ where: { id: user.id }, data: { role: "SUPER_ADMIN", disabled: false } });
    } else {
      user = await db.user.create({ data: { id: crypto.randomUUID(), name, email, role: "SUPER_ADMIN", emailVerified: true } });
      await db.activityLog.create({ data: { action: "create", entityType: "user", entityId: user.id, summary: `${email} created as Super Admin from the command line (password set by link)` } });
    }
    const token = await createSetupToken(db, user.id);
    // The local .env points at localhost, so a link for a remote database must name the live site.
    const remoteDb = !/@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "");
    const base = (arg("url") || (remoteDb ? "https://cruiseshiparrivals.com" : process.env.BETTER_AUTH_URL) || "http://localhost:3000").replace(/\/$/, "");
    console.log(`Super Admin ${email} is ready. Open this link within ${SETUP_LINK_HOURS} hours to choose the password (it works once):`);
    console.log(`${base}/admin/setup#${token}`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
