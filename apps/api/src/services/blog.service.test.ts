import { describe, expect, test, mock, afterEach } from "bun:test";
import { getBlogPosts } from "./blog.service";

// Testlar real blog.saidmurod.com'ga chiqmaydi - global `fetch` almashtiriladi.
const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

function mockFetch(response: Response) {
  globalThis.fetch = mock(async () => response.clone()) as unknown as typeof fetch;
}

describe("blog.service", () => {
  // DIQQAT: bu test birinchi turishi kerak. `getBlogPosts` javobni modul
  // darajasidagi keshda saqlaydi, shuning uchun muvaffaqiyatli chaqiruvdan
  // keyin xato holatini sinab bo'lmaydi - kesh javob berib yuboradi.
  test("blog API xato qaytarsa, xatolik tashlanadi", async () => {
    mockFetch(new Response("upstream down", { status: 503 }));
    await expect(getBlogPosts(3)).rejects.toThrow("503");
  });

  test("post ommaviy shaklga to'g'ri o'giriladi va kesh limitga bo'ysunadi", async () => {
    mockFetch(
      Response.json({
        posts: [
          {
            id: 24,
            title: "RustDesk",
            slug: "rustdesk",
            content: "<p>Avval <strong>AnyDesk</strong> ishlatardim.</p><p>Keyin &amp; endi RustDesk.</p>",
            category: "technology",
            created_at: "2026-04-12T16:32:53.093Z",
          },
          {
            id: 11,
            title: "Insonlar nega pul to'lashdan qochishadi?",
            slug: "insonlar-nega-pul",
            content: "<p>Bugungi raqamli dunyoda...</p>",
            category: "all",
            created_at: "2026-02-03T07:20:21.306Z",
          },
        ],
      }),
    );

    const posts = await getBlogPosts(5);
    expect(posts).toHaveLength(2);

    expect(posts[0]).toEqual({
      id: 24,
      title: "RustDesk",
      slug: "rustdesk",
      url: "https://blog.saidmurod.com/post/rustdesk",
      category: "technology",
      excerpt: "Avval AnyDesk ishlatardim. Keyin & endi RustDesk.",
      publishedAt: "2026-04-12T16:32:53.093Z",
    });

    // "all" - blogdagi "kategoriyasiz" belgisi, ko'rsatilmasligi kerak.
    expect(posts[1]?.category).toBeNull();

    // Ikkinchi chaqiruv keshdan keladi (fetch qayta chaqirilmaydi), lekin
    // `limit` baribir qo'llanishi kerak.
    expect(await getBlogPosts(1)).toHaveLength(1);
  });
});
