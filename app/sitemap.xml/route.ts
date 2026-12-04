// 사이트맵 (/sitemap.xml). 홈페이지 메뉴 페이지 + 공지사항 + 블로그(전체 글·카테고리·발행된 글)를 검색엔진에 알린다.
//
// Next 의 사이트맵 규격 파일(app/sitemap.ts)을 쓰지 않고 글자를 직접 만든다 (2026-12-04, 웹블로그 기본형 webblog-base 와 같은 방식).
// 그 방식은 빌드 때 한 번 만든 결과가 굳어서, 주기 재생성이나 글 저장 때 직접 갱신을 걸어도 새 글이 다음 배포 때까지 안 들어오는 일이 있었다.
// 글 · 공지사항을 저장하면 저장 훅(collections/Posts.ts · Notices.ts)이, 예약 글은 5분 작업(app/(site)/next/cron/publish)이 이 주소를 바로 갱신한다.
import { MENU, pageHref } from "@/lib/site";
import { getAllPosts, getCategories } from "@/lib/payload";
import { getNotices } from "@/lib/notices";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Entry = { url: string; lastModified?: string; changeFrequency: string; priority: number };

export async function GET(): Promise<Response> {
  const [posts, categories, notices] = await Promise.all([getAllPosts(), getCategories(), getNotices()]);
  const sitePages = MENU.flatMap((g) => g.pages.filter((p) => !p.external).map((p) => pageHref(g, p)));
  const entries: Entry[] = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...sitePages.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "monthly", priority: 0.8 })),
    ...notices.map((n) => ({ url: `${SITE_URL}/community/notice/${n.id}`, lastModified: n.date, changeFrequency: "yearly", priority: 0.4 })),
    { url: `${SITE_URL}/blog`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/blog/posts`, changeFrequency: "daily", priority: 0.7 },
    ...categories.map((c) => ({ url: `${SITE_URL}/blog/${c.slug}`, changeFrequency: "weekly", priority: 0.7 })),
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.category}/${encodeURIComponent(p.slug)}`,
      lastModified: p.updatedAt ?? p.publishedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
  // 같은 주소가 두 번 들어가지 않게 (메뉴에 /blog 가 있으면 위의 /blog 와 겹친다)
  const seen = new Set<string>();
  const body = entries
    .filter((e) => (seen.has(e.url) ? false : (seen.add(e.url), true)))
    .map(
      (e) =>
        `<url>\n<loc>${escape(e.url)}</loc>\n${e.lastModified ? `<lastmod>${new Date(e.lastModified).toISOString()}</lastmod>\n` : ""}<changefreq>${e.changeFrequency}</changefreq>\n<priority>${e.priority}</priority>\n</url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
