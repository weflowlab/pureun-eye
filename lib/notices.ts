// 공지사항 · 자주묻는질문 조회 (서버 컴포넌트 전용). 관리자 '홈페이지 → 공지사항 / 자주묻는질문' 에서 고친 내용을 읽는다.
import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Faq as PFaq, Notice as PNotice } from "@/payload-types";
import { mediaUrl } from "./mediaUrl";
import type { NewsPost } from "./news";
import { FAQ_GROUPS } from "./faqGroups";

const getClient = () => getPayload({ config });

// 날짜는 한국 시간 기준 "2026-01-05" (관리자에서 날짜만 고르면 그날 0시(한국)로 저장된다)
const ymd = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

function mapNotice(d: PNotice): NewsPost {
  const m = d.image;
  return {
    id: d.id,
    title: d.title,
    category: d.category,
    pinned: !!d.pinned,
    date: ymd(d.date),
    image: m && typeof m === "object" && m.url ? { url: mediaUrl(m.url), alt: m.alt ?? d.title, width: m.width ?? undefined, height: m.height ?? undefined } : undefined,
    body: d.body.replace(/\r\n/g, "\n").split("\n"),
    link: d.linkLabel && d.linkHref ? { label: d.linkLabel, href: d.linkHref } : undefined,
  };
}

/** 공지사항 캐시 태그 — 관리자에서 공지사항을 저장·삭제하면 저장 훅(collections/Notices.ts)이 무효로 만든다 */
export const NOTICES_TAG = "notices";

// 공지사항 목록 페이지(/community/notice)는 ?page= · ?cat= 때문에 방문할 때마다 서버가 그린다.
// 그때마다 DB(Neon)를 깨우지 않도록 목록을 Next 데이터 캐시에 들고 있는다 (lib/schedule.ts 와 같은 방식).
// DB 는 공지사항을 저장·삭제한 뒤 처음 한 번만 읽는다 (이 캐시는 배포를 넘어 유지된다). DB 를 못 읽은 결과(오류)는 캐시에 남지 않는다.
const loadNotices = unstable_cache(
  async (): Promise<NewsPost[]> => {
    const payload = await getClient();
    const { docs } = await payload.find({ collection: "notices", sort: ["-date", "-id"], limit: 1000, depth: 1, pagination: false });
    return docs.map(mapNotice);
  },
  ["notices"],
  { tags: [NOTICES_TAG] },
);

/** 공지사항 전체 (최신순: 작성일 → 나중에 쓴 글). DB 를 못 읽으면 빈 목록 */
export const getNotices = cache(async (): Promise<NewsPost[]> => {
  try {
    return await loadNotices();
  } catch (e) {
    console.error("[notices] 공지사항을 읽지 못했습니다", e);
    return [];
  }
});

/** id 로 공지사항 하나 */
export const getNotice = cache(async (id: number): Promise<NewsPost | undefined> => {
  if (!Number.isInteger(id) || id <= 0) return undefined;
  return (await getNotices()).find((p) => p.id === id);
});

export type FaqItem = { q: string; a: string; link?: { href: string; label: string } };
export type FaqGroupItems = { title: string; items: FaqItem[] };

/** 자주묻는질문 — 분야 순서(lib/faqGroups.ts) → 표시 순서. 질문이 없는 분야는 뺀다 */
export const getFaqGroups = cache(async (): Promise<FaqGroupItems[]> => {
  let docs: PFaq[] = [];
  try {
    const payload = await getClient();
    docs = (await payload.find({ collection: "faqs", sort: ["order", "id"], limit: 500, depth: 0, pagination: false })).docs;
  } catch (e) {
    console.error("[faqs] 자주묻는질문을 읽지 못했습니다", e);
  }
  return FAQ_GROUPS.map((title) => ({
    title,
    items: docs
      .filter((d) => d.group === title)
      .map((d) => ({ q: d.question, a: d.answer, link: d.linkLabel && d.linkHref ? { href: d.linkHref, label: d.linkLabel } : undefined })),
  })).filter((g) => g.items.length > 0);
});
