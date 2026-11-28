import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import * as actions from "@/app/admin/actions";
import { emptyObject, hrefSchema, objectSchema, resolve, withDefaults } from "@/cms/fields";
import { emptySection, typeDef } from "@/cms/registry";
import { buildSiteData, findRedirect, getDahabiyas, getPage } from "@/cms/public";
import { createSetupToken } from "@/cms/setup-link";
import { completeSetupAction } from "@/app/admin/setup/actions";
import { videoEmbed } from "@/components/sections/Sections";
import { dahabiyas } from "@/cms/seed/dahabiyas";
import programmes from "@/cms/seed/programmes.json";
import { egyptTours, tourPolicies } from "@/cms/seed/egypt-tours";
import { deliverEnquiry, deliveryMode, formSubmitRequest } from "@/lib/delivery";
import { emptyEnquiry } from "@/lib/enquiry";
import { makeUser, resetDatabase, signInAs } from "./helpers";

const L = (en: string) => ({ en, it: "", es: "" });

function pageData(title: string, sections: unknown[] = []) {
  return { ...emptyObject(typeDef("page").fields), title: L(title), showBreadcrumb: true, sections };
}

function heroSection(title: string) {
  const s = emptySection("hero");
  s.data = { ...s.data, style: "plain", title: L(title) };
  return s;
}

beforeEach(async () => {
  await resetDatabase();
  signInAs(null);
});

describe("permissions are enforced on the server", () => {
  it("rejects every action without a session", async () => {
    const r = await actions.createEntryAction("page", "about-us", pageData("About"));
    expect(r.ok).toBe(false);
    expect(await db.entry.count()).toBe(0);
  });

  it("lets a Viewer read but not change anything", async () => {
    signInAs(await makeUser("VIEWER"));
    expect((await actions.createEntryAction("page", "x", pageData("X"))).ok).toBe(false);
    expect((await actions.refreshSiteAction()).ok).toBe(false);
    expect((await actions.createUserAction({ name: "A B", email: "a@b.co", role: "EDITOR", password: "a-long-password-1" })).ok).toBe(false);
    expect(await db.entry.count()).toBe(0);
  });

  it("lets an Editor manage content but not users, settings or redirects", async () => {
    const editor = await makeUser("EDITOR");
    signInAs(editor);
    const created = await actions.createEntryAction("page", "team", pageData("Team"));
    expect(created.ok).toBe(true);
    expect((await actions.createUserAction({ name: "A B", email: "a@b.co", role: "EDITOR", password: "a-long-password-1" })).ok).toBe(false);
    expect((await actions.saveRedirectAction({ fromPath: "/a", toPath: "/b", permanent: true })).ok).toBe(false);
    expect((await actions.createEntryAction("settings", "", {})).ok).toBe(false);
  });

  it("re-checks the role on every call, so demotion and disabling apply immediately", async () => {
    const user = await makeUser("EDITOR");
    signInAs(user);
    expect((await actions.createEntryAction("page", "one", pageData("One"))).ok).toBe(true);
    await db.user.update({ where: { id: user.id }, data: { role: "VIEWER" } });
    expect((await actions.createEntryAction("page", "two", pageData("Two"))).ok).toBe(false);
    await db.user.update({ where: { id: user.id }, data: { role: "EDITOR", disabled: true } });
    expect((await actions.createEntryAction("page", "three", pageData("Three"))).ok).toBe(false);
  });
});

describe("pages, drafts and publishing", () => {
  it("keeps drafts private and shows published pages in every language", async () => {
    signInAs(await makeUser("EDITOR"));
    const r = await actions.createEntryAction("page", "our-boats", pageData("Our boats", [heroSection("Meet the fleet")]));
    expect(r.ok).toBe(true);
    const id = (r as { data: { id: string } }).data.id;
    expect(await getPage("our-boats", "en")).toBeNull();

    const entry = await db.entry.findUniqueOrThrow({ where: { id } });
    const published = await actions.publishAction(id, entry.version, entry.draft, "our-boats", true);
    expect(published.ok).toBe(true);
    const page = await getPage("our-boats", "en");
    expect(page?.title).toBe("Our boats");
    expect(page?.sections[0].data.title).toBe("Meet the fleet");
    // Italian falls back to English while untranslated.
    expect((await getPage("our-boats", "it"))?.title).toBe("Our boats");

    // A later draft change does not reach the public site until published.
    const after = await db.entry.findUniqueOrThrow({ where: { id } });
    await actions.saveDraftAction(id, after.version, pageData("Our boats (new)", [heroSection("Meet the fleet")]), "our-boats");
    expect((await getPage("our-boats", "en"))?.title).toBe("Our boats");
  });

  it("rejects publishing when required fields are missing", async () => {
    signInAs(await makeUser("EDITOR"));
    const r = await actions.createEntryAction("page", "empty", pageData(""));
    const id = (r as { data: { id: string } }).data.id;
    const e = await db.entry.findUniqueOrThrow({ where: { id } });
    const p = await actions.publishAction(id, e.version, e.draft, "empty", true);
    expect(p.ok).toBe(false);
    expect((p as { error: string }).error).toMatch(/title/i);
  });

  it("validates slugs: format, reserved routes and uniqueness", async () => {
    signInAs(await makeUser("EDITOR"));
    expect((await actions.createEntryAction("page", "Bad Slug!", pageData("x"))).ok).toBe(false);
    expect((await actions.createEntryAction("page", "blog", pageData("x"))).ok).toBe(false);
    expect((await actions.createEntryAction("page", "admin", pageData("x"))).ok).toBe(false);
    expect((await actions.createEntryAction("page", "unique-one", pageData("x"))).ok).toBe(true);
    const dup = await actions.createEntryAction("page", "unique-one", pageData("y"));
    expect(dup.ok).toBe(false);
    expect((dup as { error: string }).error).toMatch(/already uses/);
  });

  it("creates a redirect when a published URL changes", async () => {
    signInAs(await makeUser("EDITOR"));
    const id = ((await actions.createEntryAction("page", "old-name", pageData("Page"))) as { data: { id: string } }).data.id;
    let e = await db.entry.findUniqueOrThrow({ where: { id } });
    await actions.publishAction(id, e.version, e.draft, "old-name", true);
    e = await db.entry.findUniqueOrThrow({ where: { id } });
    const r = await actions.publishAction(id, e.version, e.draft, "new-name", true);
    expect(r.ok).toBe(true);
    expect(await findRedirect("/old-name")).toMatchObject({ toPath: "/new-name", permanent: true });
    expect(await getPage("new-name", "en")).not.toBeNull();
    expect(await getPage("old-name", "en")).toBeNull();
  });

  it("detects conflicting edits instead of overwriting silently", async () => {
    signInAs(await makeUser("EDITOR"));
    const id = ((await actions.createEntryAction("page", "shared", pageData("Shared"))) as { data: { id: string } }).data.id;
    const first = await actions.saveDraftAction(id, 1, pageData("Edit A"), "shared");
    expect(first.ok).toBe(true);
    const stale = await actions.saveDraftAction(id, 1, pageData("Edit B"), "shared");
    expect(stale.ok).toBe(false);
    expect((stale as { conflict?: unknown }).conflict).toBeTruthy();
    const saved = await db.entry.findUniqueOrThrow({ where: { id } });
    expect((saved.draft as { title: { en: string } }).title.en).toBe("Edit A");
  });

  it("keeps revisions and restores an earlier version as a draft", async () => {
    signInAs(await makeUser("EDITOR"));
    const id = ((await actions.createEntryAction("page", "history", pageData("Version one"))) as { data: { id: string } }).data.id;
    await actions.saveDraftAction(id, 1, pageData("Version two"), "history");
    const first = await db.revision.findFirstOrThrow({ where: { entryId: id, version: 1 } });
    const r = await actions.restoreRevisionAction(id, first.id, 2);
    expect(r.ok).toBe(true);
    const e = await db.entry.findUniqueOrThrow({ where: { id } });
    expect((e.draft as { title: { en: string } }).title.en).toBe("Version one");
    expect(await db.revision.count({ where: { entryId: id } })).toBe(3);
  });
});

describe("owner programmes", () => {
  it("seed excursions that pass the publish rules, including 2-day tours", () => {
    const { fields } = typeDef("excursion");
    const schema = objectSchema(fields, true);
    for (const { slug, ...p } of programmes) {
      const data = withDefaults(fields, { ...p, port: "some-port-id", inventoryStatus: "confirmed", featured: false, faqs: [] });
      const result = schema.safeParse(data);
      expect(result.success, `${slug}: ${JSON.stringify(result.error?.issues[0])}`).toBe(true);
    }
  });
});

describe("Egypt tours", () => {
  it("seed tours that pass the publish rules in every language", () => {
    const { fields } = typeDef("tour");
    const schema = objectSchema(fields, true);
    const texts = (items: { en: string; it: string; es: string }[]) => ({ en: items.map((x) => x.en), it: items.map((x) => x.it), es: items.map((x) => x.es) });
    for (const tour of egyptTours) {
      for (const lang of ["en", "it", "es"] as const) {
        expect(tour.title[lang] && tour.summary[lang] && tour.days.every((d) => d.title[lang] && d.text[lang]), `${tour.slug} ${lang}`).toBeTruthy();
      }
      const data = withDefaults(fields, {
        title: tour.title, duration: tour.duration, summary: tour.summary, heroPhoto: tour.heroPhoto, gallery: tour.gallery,
        days: tour.days.map((d) => ({ title: d.title, text: d.text, meals: d.meals, optional: texts(d.optional) })),
        included: texts(tour.included), cancellation: texts(tourPolicies.cancellation), children: texts(tourPolicies.children),
      });
      const result = schema.safeParse(data);
      expect(result.success, `${tour.slug}: ${JSON.stringify(result.error?.issues[0])}`).toBe(true);
    }
    expect(egyptTours).toHaveLength(19);
    expect(new Set(egyptTours.map((x) => x.slug)).size).toBe(19);
  });
});

describe("dahabiyas", () => {
  it("seeds boats that pass the publish rules, so editors can re-publish them", () => {
    const { fields } = typeDef("dahabiya");
    const schema = objectSchema(fields, true);
    for (const { slug, ...boat } of dahabiyas) {
      const result = schema.safeParse(withDefaults(fields, boat));
      expect(result.success, `${slug}: ${JSON.stringify(result.error?.issues[0])}`).toBe(true);
    }
  });

  const boat = (name: string) => ({ ...emptyObject(typeDef("dahabiya").fields), name, summary: L(`${name} summary`), heroPhoto: "photo-1" });

  it("rejects publishing a boat without its main photo", async () => {
    signInAs(await makeUser("EDITOR"));
    const created = await actions.createEntryAction("dahabiya", "no-photo", { ...boat("No Photo"), heroPhoto: "" });
    expect(created.ok).toBe(true);
    const entry = await db.entry.findFirstOrThrow({ where: { type: "dahabiya" } });
    expect((await actions.publishAction(entry.id, entry.version, entry.draft, undefined, false)).ok).toBe(false);
  });

  it("shows only published boats, and falls back to English", async () => {
    signInAs(await makeUser("EDITOR"));
    await db.media.create({ data: { id: "photo-1", url: "/x.jpg", storage: "static", filename: "x.jpg", mimeType: "image/jpeg", alt: L("A boat"), caption: L("") } });
    await actions.createEntryAction("dahabiya", "draft-boat", boat("Draft Boat"));
    await actions.createEntryAction("dahabiya", "live-boat", boat("Live Boat"));
    const live = await db.entry.findFirstOrThrow({ where: { type: "dahabiya", slug: "live-boat" } });
    expect((await actions.publishAction(live.id, live.version, live.draft, undefined, false)).ok).toBe(true);

    const boats = await getDahabiyas("it");
    expect(boats.map((b) => b.slug)).toEqual(["live-boat"]);
    expect(boats[0].summary).toBe("Live Boat summary");
  });
});

describe("trash, restore and permanent deletion", () => {
  it("hides trashed content, restores it, and blocks restores that would clash", async () => {
    signInAs(await makeUser("EDITOR"));
    const id = ((await actions.createEntryAction("page", "trip", pageData("Trip"))) as { data: { id: string } }).data.id;
    const e = await db.entry.findUniqueOrThrow({ where: { id } });
    await actions.publishAction(id, e.version, e.draft, "trip", true);
    expect(await getPage("trip", "en")).not.toBeNull();

    expect((await actions.bulkAction("trash", [id])).ok).toBe(true);
    expect(await getPage("trip", "en")).toBeNull();

    // The slug is free while the original is in the trash...
    const clashId = ((await actions.createEntryAction("page", "trip", pageData("Other"))) as { data: { id: string } }).data.id;
    const blocked = await actions.bulkAction("restore", [id]);
    expect(blocked.ok).toBe(false);
    // ...and restoring works once the clash is gone.
    await actions.bulkAction("trash", [clashId]);
    await actions.bulkAction("purge", [clashId]);
    expect((await actions.bulkAction("restore", [id])).ok).toBe(true);
    expect(await getPage("trip", "en")).not.toBeNull();
  });

  it("only deletes permanently from the trash", async () => {
    signInAs(await makeUser("EDITOR"));
    const id = ((await actions.createEntryAction("page", "keep", pageData("Keep"))) as { data: { id: string } }).data.id;
    await actions.bulkAction("purge", [id]);
    expect(await db.entry.count({ where: { id } })).toBe(1);
  });

  it("warns about dependents before deleting a referenced port", async () => {
    signInAs(await makeUser("EDITOR"));
    const port = ((await actions.createEntryAction("port", "test-port", { ...emptyObject(typeDef("port").fields), name: L("Test"), portName: L("Test Port") })) as { data: { id: string } }).data.id;
    await actions.createEntryAction("excursion", "test-trip", { ...emptyObject(typeDef("excursion").fields), title: L("Test trip"), port });
    const deps = await actions.dependentsAction(port);
    expect(deps.ok && deps.data?.map((d) => d.title)).toEqual(["Test trip"]);
  });
});

describe("users", () => {
  it("never removes or demotes the last Super Admin", async () => {
    const admin = await makeUser("SUPER_ADMIN");
    signInAs(admin);
    expect((await actions.updateUserAction(admin.id, { role: "EDITOR", disabled: false })).ok).toBe(false);
    expect((await actions.updateUserAction(admin.id, { role: "SUPER_ADMIN", disabled: true })).ok).toBe(false);
    const second = await makeUser("SUPER_ADMIN", "second@test.local");
    expect((await actions.updateUserAction(second.id, { role: "EDITOR", disabled: false })).ok).toBe(true);
    expect((await actions.deleteUserAction(admin.id)).ok).toBe(false); // cannot delete yourself
  });

  it("creates users with hashed passwords and rejects weak ones", async () => {
    signInAs(await makeUser("SUPER_ADMIN"));
    expect((await actions.createUserAction({ name: "Ed Itor", email: "ed@test.local", role: "EDITOR", password: "short" })).ok).toBe(false);
    expect((await actions.createUserAction({ name: "Ed Itor", email: "ed@test.local", role: "EDITOR", password: "a-long-enough-password" })).ok).toBe(true);
    const account = await db.account.findFirstOrThrow({ where: { user: { email: "ed@test.local" } } });
    expect(account.password).not.toContain("a-long-enough-password");
  });

  it("sets a password through a one-time setup link that cannot be reused or guessed", async () => {
    const admin = await makeUser("SUPER_ADMIN");
    const token = await createSetupToken(db, admin.id);
    expect((await db.verification.findFirstOrThrow()).value).not.toBe(token); // only a hash is stored
    expect((await completeSetupAction("not-the-token", "a-long-enough-password")).ok).toBe(false);
    expect((await completeSetupAction(token, "short")).ok).toBe(false);
    expect(await completeSetupAction(token, "a-long-enough-password")).toEqual({ ok: true, email: admin.email });
    expect(await db.account.count({ where: { userId: admin.id, providerId: "credential" } })).toBe(1);
    expect((await completeSetupAction(token, "another-long-password")).ok).toBe(false); // single use

    const expired = await createSetupToken(db, admin.id);
    await db.verification.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await completeSetupAction(expired, "a-long-enough-password")).ok).toBe(false);
  });
});

describe("media uploads", () => {
  const png = Buffer.from("89504e470d0a1a0a0000000d4948445200000001000000010806000000" + "1f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082", "hex");

  it("stores valid images persistently and tracks where they are used", async () => {
    signInAs(await makeUser("EDITOR"));
    const form = new FormData();
    form.set("file", new File([png], "tiny.png", { type: "image/png" }));
    form.set("alt", "A tiny test image");
    const r = await actions.uploadMediaAction(form);
    expect(r.ok).toBe(true);
    const media = await db.media.findUniqueOrThrow({ where: { id: (r as { data: { id: string } }).data.id } });
    expect(media).toMatchObject({ mimeType: "image/png", width: 1, height: 1, storage: "local" });

    const page = pageData("With image", [{ ...emptySection("image"), data: { image: media.id, size: "full", showCaption: false } }]);
    const id = ((await actions.createEntryAction("page", "with-image", page)) as { data: { id: string } }).data.id;
    const uses = await actions.mediaUsageAction(media.id);
    expect(uses.ok && uses.data?.map((u) => u.id)).toEqual([id]);
  });

  it("rejects files whose contents are not an allowed type", async () => {
    signInAs(await makeUser("EDITOR"));
    const form = new FormData();
    form.set("file", new File(["<script>alert(1)</script>"], "evil.jpg", { type: "image/jpeg" }));
    const r = await actions.uploadMediaAction(form);
    expect(r.ok).toBe(false);
    expect(await db.media.count()).toBe(0);
  });

  it("rejects files over the size limit", async () => {
    signInAs(await makeUser("EDITOR"));
    const big = Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024)]);
    const form = new FormData();
    form.set("file", new File([big], "big.png", { type: "image/png" }));
    expect((await actions.uploadMediaAction(form)).ok).toBe(false);
  });
});

describe("safe rendering and validation", () => {
  it("only accepts safe link targets", () => {
    for (const ok of ["/ports", "https://example.com", "mailto:a@b.co", "tel:+20 100", "#top", ""]) expect(hrefSchema.safeParse(ok).success).toBe(true);
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "//evil.com", "http://insecure.com"]) expect(hrefSchema.safeParse(bad).success).toBe(false);
  });

  it("embeds only YouTube and Vimeo through privacy-friendly players", () => {
    expect(videoEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(videoEmbed("https://vimeo.com/76979871")).toBe("https://player.vimeo.com/video/76979871?dnt=1");
    expect(videoEmbed("https://evil.com/video")).toBeNull();
    expect(videoEmbed("javascript:alert(1)")).toBeNull();
  });

  it("rejects unknown section types and bad section data", () => {
    const schema = objectSchema(typeDef("page").fields, true);
    expect(schema.safeParse(pageData("x", [{ id: "a", type: "script", hidden: false, data: {} }])).success).toBe(false);
    const badLink = heroSection("x");
    badLink.data.primaryHref = "javascript:alert(1)";
    expect(schema.safeParse(pageData("x", [badLink])).success).toBe(false);
  });

  it("falls back to English for untranslated text", () => {
    const fields = typeDef("faq").fields;
    expect(resolve(fields, { q: { en: "Question?", it: "", es: "¿Pregunta?" }, a: L("Answer") }, "it").q).toBe("Question?");
    expect(resolve(fields, { q: { en: "Question?", it: "", es: "¿Pregunta?" }, a: L("Answer") }, "es").q).toBe("¿Pregunta?");
  });

  it("builds site data with only published content", async () => {
    signInAs(await makeUser("EDITOR"));
    await actions.createEntryAction("faq", "", { q: L("Draft question?"), a: L("Hidden") });
    const site = await buildSiteData("en");
    expect(site.faqs).toHaveLength(0);
  });
});

describe("enquiry delivery through FormSubmit", () => {
  const enquiry = { ...emptyEnquiry, port: "safaga", date: "2027-01-10", travellers: "2", name: "Test Guest", email: "guest@example.com", consent: true };

  beforeEach(() => {
    vi.stubEnv("ENQUIRY_TO_EMAIL", "office@example.com");
    vi.stubEnv("ENQUIRY_VIA", "formsubmit");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("only checks the enquiry on the server and hands the browser what to send, with the guest as reply-to", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(deliveryMode()).toBe("formsubmit");
    const site = await buildSiteData("en");
    expect(await deliverEnquiry(enquiry, "en", site)).toEqual({ ok: true, mode: "formsubmit" });
    // FormSubmit refuses requests from servers (HTTP 403), so the server must not call it.
    expect(fetchMock).not.toHaveBeenCalled();
    const request = formSubmitRequest(enquiry, "en", site);
    expect(request.endpoint).toBe("https://formsubmit.co/ajax/office%40example.com");
    expect(request.fields).toMatchObject({ _replyto: "guest@example.com", name: "Test Guest", _captcha: "false" });
  });
});

