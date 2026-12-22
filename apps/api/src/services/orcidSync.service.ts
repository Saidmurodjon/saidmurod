// Pulls the owner's papers from ORCID, so adding one there is enough for it to
// appear on the site. Google Scholar has no API and blocks servers, hence ORCID;
// Crossref then supplies what ORCID entries often lack: the DOI and citations.
import { eq } from "drizzle-orm";
import { z } from "zod";
import type { OrcidSyncResult } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { publications } from "../db/schema";

const TIMEOUT_MS = 15_000;
// ORCID's limit for one bulk request.
const BULK_LIMIT = 100;

const text = z.object({ value: z.string() });
const externalIds = z.object({
  "external-id": z
    .array(z.object({ "external-id-type": z.string(), "external-id-value": z.string(), "external-id-relationship": z.string().nullish() }))
    .nullish(),
});
const worksSchema = z.object({
  group: z.array(z.object({ "work-summary": z.array(z.object({ "put-code": z.number() })).min(1) })),
});
const workSchema = z.object({
  "put-code": z.number(),
  title: z.object({ title: text }),
  "journal-title": text.nullish(),
  "publication-date": z.object({ year: text.nullish() }).nullish(),
  "external-ids": externalIds.nullish(),
  url: text.nullish(),
  contributors: z.object({ contributor: z.array(z.object({ "credit-name": text.nullish() })).nullish() }).nullish(),
});
// A work that can't be read comes back as an error entry; it is skipped.
const bulkSchema = z.object({ bulk: z.array(z.object({ work: workSchema.optional() })) });
const crossrefSchema = z.object({
  message: z.object({
    items: z.array(z.object({ DOI: z.string(), title: z.array(z.string()).default([]), "is-referenced-by-count": z.number().default(0) })),
  }),
});

type Work = z.infer<typeof workSchema>;

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
}

// The same paper is typed with different punctuation and case in each database.
export const titleKey = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

// "Yusupov, Dilmurod" -> "D. Yusupov", the form the site already uses.
export function shortName(name: string): string {
  const [family, given] = name.split(",").map((part) => part.trim());
  if (!family || !given) return name.trim();
  return `${given.split(/\s+/).map((part) => `${part[0]?.toUpperCase()}.`).join(" ")} ${family}`;
}

function linkOf(work: Work): string | null {
  const doi = work["external-ids"]?.["external-id"]?.find(
    (id) => id["external-id-type"] === "doi" && id["external-id-relationship"] !== "part-of",
  )?.["external-id-value"];
  if (doi) return `https://doi.org/${doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")}`;
  const url = work.url?.value;
  // Rendered as a link on the site, so anything but a web address is dropped.
  return url && /^https?:\/\//i.test(url) ? url : null;
}

// Optional extra: when Crossref is down or doesn't know the paper, the sync goes on without it.
async function findInCrossref(title: string) {
  try {
    const query = new URLSearchParams({ "query.bibliographic": title, rows: "3", select: "DOI,title,is-referenced-by-count" });
    const { message } = crossrefSchema.parse(await getJson(`https://api.crossref.org/works?${query}`));
    // The search always returns something, so only an identical title counts.
    const match = message.items.find((item) => item.title.some((candidate) => titleKey(candidate) === titleKey(title)));
    return match ? { url: `https://doi.org/${match.DOI}`, citations: match["is-referenced-by-count"] } : null;
  } catch (err) {
    console.error("Crossref lookup failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

async function fetchWorks(orcidId: string): Promise<Work[]> {
  const base = `https://pub.orcid.org/v3.0/${orcidId}`;
  const { group } = worksSchema.parse(await getJson(`${base}/works`));
  // A group is one paper reported by several sources; the first is the owner's preferred version.
  const codes = group.map((g) => g["work-summary"][0]!["put-code"]);
  const works: Work[] = [];
  for (let i = 0; i < codes.length; i += BULK_LIMIT) {
    const { bulk } = bulkSchema.parse(await getJson(`${base}/works/${codes.slice(i, i + BULK_LIMIT).join(",")}`));
    works.push(...bulk.flatMap((entry) => entry.work ?? []));
  }
  return works;
}

// New papers are published right away: the ORCID list is the owner's own.
// Existing rows keep everything edited in the admin panel; only an empty link
// is filled in and the citation count can grow (Scholar often counts more than
// Crossref, so it never goes down). Nothing is ever deleted here.
export async function syncOrcidPublications(orcidId: string): Promise<OrcidSyncResult> {
  const db = getDb();
  const works = await fetchWorks(orcidId);
  const existing = await db.select().from(publications);
  const result: OrcidSyncResult = { found: works.length, added: [], updated: 0 };

  for (const work of works) {
    const putCode = work["put-code"];
    const title = work.title.title.value.trim();
    // The put-code first: the title may have been corrected in the admin panel.
    const row =
      existing.find((item) => item.orcidPutCode === putCode) ?? existing.find((item) => titleKey(item.title) === titleKey(title));
    const crossref = await findInCrossref(title);
    const url = linkOf(work) ?? crossref?.url ?? null;

    if (row) {
      const next = {
        orcidPutCode: putCode,
        url: row.url ?? url,
        citationCount: Math.max(row.citationCount, crossref?.citations ?? 0),
      };
      if (next.orcidPutCode === row.orcidPutCode && next.url === row.url && next.citationCount === row.citationCount) continue;
      await db.update(publications).set(next).where(eq(publications.id, row.id));
      result.updated += 1;
      continue;
    }

    const year = Number(work["publication-date"]?.year?.value);
    const authors = (work.contributors?.contributor ?? []).flatMap((c) => (c["credit-name"] ? shortName(c["credit-name"].value) : []));
    const [created] = await db
      .insert(publications)
      .values({
        title,
        authors: authors.join(", ") || "S. Khamdamov",
        venue: work["journal-title"]?.value ?? "",
        year: Number.isInteger(year) && year > 0 ? year : new Date().getFullYear(),
        url,
        citationCount: crossref?.citations ?? 0,
        status: "published",
        orcidPutCode: putCode,
      })
      .onConflictDoNothing()
      .returning();
    if (created) {
      existing.push(created);
      result.added.push(title);
    }
  }
  return result;
}
