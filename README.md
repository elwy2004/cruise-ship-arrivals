# Cruise Ship Arrivals

Website for private shore excursions and Nile cruises for cruise passengers arriving in Egypt at **Safaga, Alexandria and
Port Said**, in English, Italian and Spanish, with an admin dashboard at **`/admin`** for managing all of its content.

Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, PostgreSQL + Prisma 7, Better Auth.

---

## 1. Local setup

Requires Node.js 20.9+ (24 recommended).

```bash
npm install
cp .env.example .env              # then fill in BETTER_AUTH_SECRET (see below)
npm run db                        # terminal 1: local PostgreSQL on :5455 (keeps running)
npm run db:migrate                # terminal 2: create the tables
npm run cms:import                # copy the original website content into the database
npm run admin:create -- --email you@example.com --name "Your Name"
npm run dev                       # http://localhost:3000 and http://localhost:3000/admin
```

`npm run db` runs a real PostgreSQL server from `node_modules` (no Docker needed) and stores its data in `./.pgdata`.
Local uploads are stored in `./.uploads`. Both folders are git-ignored.

Other commands: `npm run typecheck`, `npm run lint`, `npm test` (uses a separate `csa_test` database on the local
server), `npm run build && npm start`.

## 2. Environment variables

See `.env.example` for the full list. Required in every environment:

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. In production use your provider's **pooled** URL (Neon: the `-pooler` host). |
| `BETTER_AUTH_SECRET` | Random secret for signing sessions. Generate with `openssl rand -base64 32`. Never commit it. |
| `BETTER_AUTH_URL` | The site's public origin, e.g. `https://cruiseshiparrivals.com`. Used for login request checks. |
| `BLOB_READ_WRITE_TOKEN` | **Production only.** Vercel Blob token for uploads. Without it, uploads are refused in production (never stored on the server's temporary disk). |
| `NEXT_PUBLIC_SITE_URL` | Public URL, for canonical links, the sitemap and sharing images. |
| `NEXT_PUBLIC_SITE_ENV` | Set to `production` **only** on the live site. Anything else keeps the site out of search engines. |

Optional: enquiry delivery (`ENQUIRY_WEBHOOK_URL`, or `RESEND_API_KEY` + `ENQUIRY_TO_EMAIL` + `ENQUIRY_FROM_EMAIL`).
Contact details, social links, logos and colours are **not** environment variables any more: edit them in
`/admin › Site settings`.

## 3. Creating the first administrator (and account recovery)

There is no public sign-up and no default password. Create the first Super Admin from a terminal that can reach the
database:

```bash
npm run admin:create -- --email you@example.com --name "Your Name"
```

You are asked for the password at a hidden prompt (at least 12 characters). It is hashed before storage and never
appears in shell history or in this repository. For production, run the same command locally with `DATABASE_URL` set
to the production database, or pipe the password in from a secrets manager.

To let someone choose their own password in the browser instead (for example from a phone), add `--link`. No
password is asked for; the command prints a one-time link to `/admin/setup` that is valid for 24 hours. Only a hash of
the link is stored, and it stops working once used. Links for a remote database point at
`https://cruiseshiparrivals.com`; pass `--url https://your-domain` if the site moves. An existing account keeps its password until the link is used.

Running it again for an existing email resets that person's password, re-enables them and makes them a Super Admin.
This is the recovery procedure if every Super Admin is locked out.

After that, add everyone else in **`/admin › Users`** (Super Admins only).

| Role | Can do |
| --- | --- |
| Super Admin | Everything: content, media, Site settings, redirects, users. |
| Editor | Create, edit, publish, delete and restore content and media; navigation; homepage. Not users, Site settings or redirects. |
| Viewer | Read-only access to the dashboard and previews. |

Every page and every server action checks the session and role on the server. The last active Super Admin cannot be
demoted, disabled or removed. Sign-in is rate-limited to 5 attempts per 5 minutes per IP address.

## 4. Deploying (Vercel)

1. **Database.** Add a PostgreSQL database to the Vercel project (Vercel Marketplace › Neon). It sets `DATABASE_URL`.
2. **File storage.** Add a Vercel Blob store to the project. It sets `BLOB_READ_WRITE_TOKEN`.
3. **Secrets.** Add `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in Project › Settings › Environment Variables.
4. **Migrate and import** (from your machine, with `DATABASE_URL` pointing at the production database):
   ```bash
   npx prisma migrate deploy
   npm run cms:import
   npm run admin:create -- --email you@example.com --name "Your Name"
   ```
5. **Deploy**: `vercel deploy --prod` (the build runs `prisma generate` and prerenders the public pages from the
   database, so the database must be reachable at build time).

Migrations are additive and data-preserving (`prisma migrate deploy` never drops data on its own). Always take a backup
before applying new migrations to production.

## 5. Backup and recovery

- **Database.** This holds all content, revisions, users and the activity log. Neon keeps point-in-time history
  (restore window depends on your plan); also take a regular `pg_dump "$DATABASE_URL" > backup.sql` and store it
  outside Vercel, especially before migrations. Restore with `psql "$DATABASE_URL" < backup.sql`.
- **Uploads.** Files live in Vercel Blob. Media records in the database point to them, so back up both together.
  Deleting a file permanently from the admin Trash also deletes it from Blob.
- **Content mistakes** do not need a backup: use the item's **History** to restore an earlier version, or the **Trash**
  to restore deleted items.
- `npm run cms:import` only adds missing content and never overwrites edits, so it is safe to re-run. `--force`
  re-imports the original content over existing entries; avoid it once people have edited content.

## 6. Editor's guide

**Signing in.** Go to `/admin`. If you are not signed in you are sent to the login page.

**Editing a page or item.** Choose it in the sidebar (Homepage, Pages, Excursions, Ports, Nile cruises page, Dahabiyas, Blog posts,
FAQs, Testimonials, Navigation). Use the **English / Italiano / Español** buttons above the form to switch the language
you are editing; text left empty in Italian or Spanish shows the English version on the site, and a dot marks languages
with missing translations.

**Save draft vs Publish.** *Save draft* stores your changes privately; visitors still see the published version.
*Publish* puts the current form live immediately. *Preview* opens the saved draft exactly as the page will look, in the
language you are editing (only signed-in admins can open previews). *Discard changes* returns the draft to the published
version. *Unpublish* takes an item off the site without deleting it.

**Adding sections to a page.** Open a page (Pages › About, or *New page*), then *Add section*. Choose a type (header,
text, image and text, image, gallery, feature list, cards, FAQ, testimonials, video, contact details, call to action).
Reorder by dragging the ⠿ handle (keyboard: focus it, press Space, use the arrow keys, press Space again) or with the
up/down arrows. The eye icon hides a section without deleting it. Text supports links as `[text](/page)` or
`[text](https://…)` and bold as `**text**`.

**Uploading media.** *Media library › Upload files* (or *Upload* inside any photo picker). JPG, PNG, WebP, GIF, AVIF,
PDF, MP4 and WebM up to 4 MB; large photos are resized automatically. Click a file to add alt text and captions in each
language, the credit and licence, to see where it is used, or to *Replace file* (every page using it updates).

**Changing a URL.** Edit the *URL slug* and publish. You are offered a redirect from the old address (recommended).
Super Admins can manage all redirects in *Redirects*.

**Deleting and restoring.** *Move to trash* removes an item from the site; you are warned if other content links to it,
or if a file is still in use. Restore it from **Trash**. *Delete permanently* (in the Trash) cannot be undone and asks
you to type DELETE.

**History and conflicts.** Every save and publish is kept: open *All versions* in the editor and *Restore* any of them
as a draft. If someone else saved the same item after you opened it, you are told who and when, and you choose whether
to load their version or overwrite with yours; nothing is overwritten silently. *Activity log* shows who changed what.

**Site settings** (Super Admins): site name, logos, favicon, default sharing image, contact email/phone/WhatsApp (the
WhatsApp button appears only when a number is set), social links, an announcement bar, button and navy colours, and
whether search engines may index the site.

## 7. How it fits together

| Path | What it does |
| --- | --- |
| `prisma/schema.prisma` | Users, sessions, content entries (draft + published JSON), revisions, media, media usage, redirects, activity log. |
| `src/cms/registry.ts` | Every content type and page-builder section, defined once as fields. |
| `src/cms/fields.ts` | Field engine: validation (zod), empty values, resolving for the site, media/reference tracking. |
| `src/cms/service.ts` | Create, save, publish, unpublish, trash, restore, purge, revisions, conflicts (transactions). |
| `src/cms/public.ts` | Cached reads of **published** content only (tag `cms`); admin actions refresh it on publish. |
| `src/app/admin/actions.ts` | Server actions; each checks the role first. |
| `src/app/[lang]/…` | Public site (EN unprefixed, `/it`, `/es`), rendered from the database. |
| `src/app/admin/…` | The dashboard. |
| `scripts/import-content.ts` | Idempotent import of the original content in `src/cms/seed/`. |
| `tests/` | Integration tests for permissions, publishing, slugs, redirects, conflicts, trash, uploads and safe rendering. |

Interface wording that is not content (button labels, form messages) stays in `src/i18n/dictionaries/`, so all three
languages stay consistent; changing it is a code change.

## Enquiries

The two-step form (`/enquire`) validates in the browser and again on the server with the same rules
(`src/lib/enquiry.ts`), against the published ports and excursions. Spam protection: honeypot field, minimum completion
time and a per-IP rate limit. Delivery: `ENQUIRY_WEBHOOK_URL` (JSON POST), or Resend email; with neither, the form runs in
clearly labelled **demo mode** and never claims an enquiry was sent.
