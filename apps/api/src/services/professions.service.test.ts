import { describe, expect, test, mock } from "bun:test";

// A minimal in-memory stand-in for the drizzle `Db` chain used by
// professions.service.ts. It doesn't reproduce real SQL filtering — it's a
// thin-wrapper test, so only the service's own pass-through/error behavior
// is asserted, not drizzle's query semantics.
function queryChain(rows: unknown[]): Promise<unknown[]> & { where: () => unknown; orderBy: () => unknown; limit: (n: number) => unknown } {
  const promise = Promise.resolve(rows);
  return Object.assign(promise, {
    where: () => queryChain(rows),
    orderBy: () => queryChain(rows),
    limit: (n: number) => queryChain(rows.slice(0, n)),
  });
}

function makeFakeDb(store: Record<string, unknown>[]) {
  let nextId = store.length + 1;
  return {
    select: () => ({ from: () => queryChain(store) }),
    insert: () => ({
      values: (row: Record<string, unknown>) => ({
        returning: () => {
          const created = { id: nextId++, ...row };
          store.push(created);
          return Promise.resolve([created]);
        },
      }),
    }),
    update: () => ({
      set: () => ({
        where: () => ({ returning: () => Promise.resolve([]) }),
      }),
    }),
    delete: () => ({
      where: () => ({ returning: () => Promise.resolve([]) }),
    }),
  };
}

let store: Record<string, unknown>[] = [];
mock.module("../db/client", () => ({ getDb: () => makeFakeDb(store) }));

const { createProfession, getAllProfessions, updateProfession } = await import("./professions.service");

describe("professions.service", () => {
  test("createProfession makes a new profession visible through getAllProfessions", async () => {
    store = [];
    const created = await createProfession({
      slug: "developer",
      icon: "code",
      titleUz: "Full-stack dasturchi",
      titleEn: "Full-stack developer",
      titleRu: "Full-stack разработчик",
      shortDescriptionUz: "Veb-ilovalar yarataman.",
      shortDescriptionEn: "Builds web apps.",
      shortDescriptionRu: "Создаю веб-приложения.",
      detailIntroUz: "Kirish matni.",
      detailIntroEn: "Intro text.",
      detailIntroRu: "Вводный текст.",
    });
    expect(created.slug).toBe("developer");

    const all = await getAllProfessions();
    expect(all).toEqual([created]);
  });

  test("updateProfession returns null when the id doesn't exist", async () => {
    store = [];
    const result = await updateProfession(999, { titleEn: "New title" });
    expect(result).toBeNull();
  });
});
