// Local PostgreSQL for development: a real Postgres server from node_modules
// (no Docker or Homebrew needed). Production uses a managed Postgres via DATABASE_URL.
//   npm run db   → starts Postgres on :5455 and keeps it running
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";

const port = Number(process.env.LOCAL_PG_PORT || 5455);
const dir = new URL("../.pgdata", import.meta.url).pathname;
const pg = new EmbeddedPostgres({ databaseDir: dir, user: "csa", password: "csa", port, persistent: true, onLog: () => {} });

if (!existsSync(dir)) await pg.initialise();
await pg.start();
try {
  await pg.createDatabase("csa");
} catch {
  /* already exists */
}
console.log(`[db] PostgreSQL ready on postgresql://csa:csa@localhost:${port}/csa`);

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
