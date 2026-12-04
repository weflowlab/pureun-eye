// 공지사항 컬렉션 (2026-12-04). 홈페이지 커뮤니티 > 공지사항(/community/notice)과 메인 "새소식" 카드에 쓰인다.
// 사이트는 lib/notices.ts 로 읽는다. 처음 내용은 lib/news.ts 의 NOTICE_SEED.
import type { CollectionConfig } from "payload";
import { revalidate } from "../lib/revalidate";
import { NEWS_CATEGORIES } from "../lib/news";

// 저장·삭제하면 목록 · 글 · 메인(새소식 카드)을 다시 만든다
const refresh = async (id: number | string, context: Record<string, unknown>) => {
  if (context.disableRevalidate) return;
  // 공지사항 목록 데이터 캐시(lib/notices.ts NOTICES_TAG)도 무효로 — 목록 페이지는 방문마다 그리지만 DB 대신 이 캐시를 읽는다
  const { revalidateTag } = await import("next/cache");
  revalidateTag("notices", { expire: 0 });
  await revalidate(["/", "/community/notice", `/community/notice/${id}`, "/sitemap.xml"]);
};

export const Notices: CollectionConfig = {
  slug: "notices",
  labels: { singular: "공지사항", plural: "공지사항" },
  access: { read: () => true },
  admin: {
    hideAPIURL: true, // 개발자용 "API" 탭을 숨긴다
    useAsTitle: "title",
    defaultColumns: ["title", "category", "pinned", "date"],
    group: "홈페이지",
    description: "홈페이지 커뮤니티 > 공지사항에 올라가는 글입니다.\n가장 최근 글 3개는 메인 페이지 '새소식'에도 나옵니다.",
    pagination: { defaultLimit: 20 },
  },
  defaultSort: "-date",
  fields: [
    { name: "title", label: "제목", type: "text", required: true },
    {
      type: "row",
      fields: [
        {
          name: "category",
          label: "분류",
          type: "select",
          required: true,
          defaultValue: "병원 소식",
          options: NEWS_CATEGORIES.map((c) => ({ label: c, value: c })),
          admin: { width: "50%" },
        },
        {
          name: "date",
          label: "작성일",
          type: "date",
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: { width: "50%", date: { pickerAppearance: "dayOnly", displayFormat: "yyyy.MM.dd" } },
        },
      ],
    },
    { name: "pinned", label: "목록 맨 위에 고정", type: "checkbox", defaultValue: false },
    {
      name: "image",
      label: "대표 이미지 (선택)",
      type: "upload",
      relationTo: "media",
      admin: { description: "글 위에 크게 보이고, 메인 '새소식' 카드 사진으로도 쓰입니다." },
    },
    {
      name: "body",
      label: "본문",
      type: "textarea",
      required: true,
      admin: { rows: 14, description: "줄을 바꾸면 사이트에서도 그대로 줄이 바뀝니다. 빈 줄을 넣으면 문단 사이가 띄워집니다." },
    },
    {
      type: "row",
      fields: [
        { name: "linkLabel", label: "본문 아래 링크 이름 (선택)", type: "text", admin: { width: "50%", placeholder: "예: 블로그 바로가기" } },
        { name: "linkHref", label: "링크 주소", type: "text", admin: { width: "50%", placeholder: "https://" } },
      ],
    },
  ],
  hooks: {
    afterChange: [({ doc, context }) => refresh(doc.id, context)],
    afterDelete: [({ doc, context }) => refresh(doc.id, context)],
  },
};
