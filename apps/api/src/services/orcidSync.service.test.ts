import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../db/schema";

function makeDb() {
  const db = drizzle(new Database(":memory:"), { schema });
  migrate(db, { migrationsFolder: `${import.meta.dir}/../../drizzle` });
  return db;
}
let db = makeDb();
mock.module("../db/client", () => ({ getDb: () => db }));
const { shortName, syncOrcidPublications } = await import("./orcidSync.service");
const { publications } = schema;

const work = (code: number, title: string) => ({
  "put-code": code,
  title: { title: { value: title } },
  "journal-title": { value: "Journal" },
  "publication-date": { year: { value: "2026" } },
  "external-ids": { "external-id": null },
  url: null,
  contributors: { contributor: [{ "credit-name": { value: "Yusupov, Dilmurod" } }, { "credit-name": null }] },
});
let works = [work(1, "First paper")];
let crossrefUp = true;
const realFetch = globalThis.fetch;

beforeEach(() => {
  db = makeDb();
  works = [work(1, "First paper")];
  crossrefUp = true;
  // No test may reach the real ORCID or Crossref.
  globalThis.fetch = (async (input: string) => {
    const { host, pathname } = new URL(input);
    if (host === "api.crossref.org") {
      if (!crossrefUp) return new Response("", { status: 503 });
      return Response.json({
        message: { items: [{ DOI: "10.1/other", title: ["Another"] }, { DOI: "10.1/first", title: ["FIRST paper."], "is-referenced-by-count": 2 }] },
      });
    }
    if (pathname.endsWith("/works")) return Response.json({ group: works.map((w) => ({ "work-summary": [{ "put-code": w["put-code"] }] })) });
    return Response.json({ bulk: [...works.map((w) => ({ work: w })), { error: {} }] });
  }) as unknown as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("a new ORCID paper is published once, with its DOI and citations", async () => {
  expect(await syncOrcidPublications("id")).toEqual({ found: 1, added: ["First paper"], updated: 0 });
  expect(await syncOrcidPublications("id")).toEqual({ found: 1, added: [], updated: 0 });
  const rows = await db.select().from(publications);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ authors: "D. Yusupov", year: 2026, url: "https://doi.org/10.1/first", citationCount: 2, status: "published" });
});

test("edits made in the admin panel survive, even a changed title", async () => {
  await db.insert(publications).values({ title: "First Paper!", authors: "Mine", venue: "V", year: 2020, citationCount: 9, status: "draft" });
  await syncOrcidPublications("id");
  await db.update(publications).set({ title: "Renamed" });
  expect((await syncOrcidPublications("id")).added).toEqual([]);
  const rows = await db.select().from(publications);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ title: "Renamed", authors: "Mine", year: 2020, citationCount: 9, status: "draft", url: "https://doi.org/10.1/first" });
});

test("works without Crossref, but fails when ORCID does not answer", async () => {
  crossrefUp = false;
  expect((await syncOrcidPublications("id")).added).toEqual(["First paper"]);
  globalThis.fetch = (async () => new Response("", { status: 500 })) as unknown as typeof fetch;
  expect(syncOrcidPublications("id")).rejects.toThrow("500");
});

test("shortName", () => {
  expect(shortName("Khamdamov, Saidmurodjon Ali")).toBe("S. A. Khamdamov");
  expect(shortName("Jane Doe")).toBe("Jane Doe");
});
