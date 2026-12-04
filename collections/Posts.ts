// 블로그 글 컬렉션. 초안(draft) → 발행(published) 워크플로우와 자동저장, 작성 중 미리보기를 지원한다.
import type { CollectionConfig } from "payload";
import { revalidate } from "../lib/revalidate";
import { pingIndexNow } from "../lib/indexnow";
import {
  lexicalEditor,
  HeadingFeature,
  BlockquoteFeature,
  OrderedListFeature,
  UnorderedListFeature,
  LinkFeature,
  UploadFeature,
  HorizontalRuleFeature,
  FixedToolbarFeature,
  EXPERIMENTAL_TableFeature,
  BlocksFeature,
  ParagraphFeature,
  BoldFeature,
  ItalicFeature,
  UnderlineFeature,
  AlignFeature,
  InlineToolbarFeature,
  type FeatureProviderServer,
} from "@payloadcms/richtext-lexical";
import { formatSlug } from "../lib/formatSlug";
import { postBlocks } from "../lib/postBlocks";
import { QuickTableFeature } from "../lib/lexical/quickTable";
import { buildPostTemplate } from "../lib/postTemplate";

/**
 * 본문 편집기 메뉴 이름을 쉬운 말로 바꾼다 (예: "비정렬 목록" → "글머리 목록").
 * 메뉴 이름은 기능마다 자기 번역을 들고 있고, 그 번역이 payload.config.ts 의 번역보다 나중에 덮어써져서 설정 쪽에서는 못 바꾼다.
 * 그래서 기능이 내놓는 한국어 번역만 여기서 갈아 끼운다.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const relabel = (provider: FeatureProviderServer<any, any, any>, ko: Record<string, string>): FeatureProviderServer<any, any, any> => {
  const original = provider.feature;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const patch = (f: any) => ({ ...f, i18n: { ...f.i18n, ko: { ...f.i18n?.ko, ...ko } } });
  return {
    ...provider,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    feature: typeof original === "function" ? async (args: any) => patch(await original(args)) : patch(original),
  };
};

/** 칸 이름 아랫줄에 옅은 설명을 붙이는 이름표 (components/blog/admin/HintLabel.tsx) — 필수 별이 이름 바로 옆에 온다 */
const hintLabel = (clientProps: { title: string; hint: string; required?: boolean; htmlFor?: string; as?: "label" | "span" }) => ({
  path: "@/components/blog/admin/HintLabel#HintLabel",
  clientProps,
});

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "글", plural: "글" },
  // 비로그인 사용자는 발행된 글만 조회
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: "published" } }),
  },
  admin: { hideAPIURL: true, /* 개발자용 "API" 탭을 숨긴다 */
    useAsTitle: "title",
    defaultColumns: ["title", "category", "author", "_status", "publishedAt"],
    group: "웹블로그",
    // 글 작성 중 오른쪽에 실제 페이지 미리보기
    livePreview: {
      url: async ({ data, req }) => {
        const base = process.env.NEXT_PUBLIC_SERVER_URL || "";
        let categorySlug = "";
        const cat = data?.category;
        if (cat && typeof cat === "object" && cat.slug) categorySlug = cat.slug;
        else if (cat) {
          const doc = await req.payload.findByID({ collection: "categories", id: cat, depth: 0 });
          categorySlug = doc.slug;
        }
        // 새 글은 카테고리나 URL 경로가 아직 없을 수 있다. 그때는 안내 화면을 보여 준다 ("//slug" 같은 깨진 경로 방지)
        if (!categorySlug || !data?.slug) return `${base}/next/preview-pending`;
        const path = `/blog/${categorySlug}/${data.slug}`;
        return `${base}/next/preview?path=${encodeURIComponent(path)}&previewSecret=${process.env.PREVIEW_SECRET}`;
      },
    },
  },
  // 초안/발행 + 자동저장 + 예약 발행
  versions: {
    // 예약은 Payload 의 "예약 발행"(작업 큐 필요, Vercel 에선 안 돎) 대신 발행일 필드로 한다: 발행일이 미래면 그 시각까지 사이트에 안 보인다 (lib/payload.ts publishedWhere)
    // 자동저장 3초: 0.5초면 SQLite 쓰기 잠금이 너무 자주 걸려 개발 서버가 멈추곤 했다
    drafts: { autosave: { interval: 3000 }, schedulePublish: false },
    // 글 한 편마다 남기는 수정 기록 개수. 기록 하나가 본문 전체를 한 벌 더 저장하므로, 글이 수백 편 쌓이면 DB 용량의 대부분이 이 기록이 된다.
    // 30 → 10 으로 줄였다 (2026-12-04, 웹블로그 기본형과 같게). 예전 내용으로 되돌리는 데는 10개면 충분하다
    maxPerDoc: 10,
  },
  fields: [
    // 사이드바는 쓰지 않는다 (모든 탭에 따라다녀 헷갈림). 설정류는 "카테고리" 탭에 모은다.
    // 제목은 탭 위에 항상 보인다 (admin.useAsTitle 필드는 Payload 규칙상 최상위에 있어야 한다)
    {
      name: "title",
      label: "제목",
      type: "text",
      required: true,
      // 복제하면 목록에서 구분되도록 "(복사본)" 을 붙인다
      hooks: { beforeDuplicate: [({ value }) => (value ? `${value} (복사본)` : value)] },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "카테고리",
          description: "카테고리와 의료진을 고르면 오른쪽 미리보기가 나타납니다.",
          fields: [
            {
              type: "row",
              fields: [
                { name: "category", label: "카테고리", type: "relationship", relationTo: "categories", required: true, admin: { width: "50%" } },
                { name: "author", label: "작성 의료진", type: "relationship", relationTo: "doctors", required: true, admin: { width: "50%" } },
              ],
            },
            { name: "thumbnail", label: "썸네일 이미지", type: "upload", relationTo: "media", admin: { components: { Label: hintLabel({ title: "썸네일 이미지", hint: "(목록 카드·공유 미리보기)", htmlFor: "field-thumbnail" }) } } },
            {
              name: "publishedAt",
              label: "발행일",
              type: "date",
              admin: {
                components: { Label: hintLabel({ title: "발행일", hint: "(예약 가능)", htmlFor: "field-publishedAt" }) },
                // 비우면 발행하는 순간으로 찍힌다. 미래 시각이면 그때까지 사이트에 안 보이다가 자동 공개, 지난 시각이면 그 날짜로 바로 발행 (예전 글 옮겨 올 때)
                // — 화면에는 설명을 달지 않는다 (칸 이름의 "예약 가능"으로 충분)
                date: { pickerAppearance: "dayAndTime", displayFormat: "yyyy.MM.dd HH:mm" },
              },
              hooks: {
                // 발행 시점에 비어 있으면 현재 시각으로
                beforeChange: [
                  ({ siblingData, value }) => {
                    if (siblingData._status === "published" && !value) return new Date();
                    return value;
                  },
                ],
                // 복제본은 발행일을 비워 새로 발행할 때 다시 찍히게 한다
                beforeDuplicate: [() => null],
              },
            },
            {
              name: "slug",
              label: "URL 경로",
              type: "text",
              unique: true,
              index: true,
              admin: { description: "비워 두면 제목으로 자동 생성됩니다 (한글 가능).\n발행 뒤에 바꾸면 기존 주소가 끊기니 주의해 주세요." },
              hooks: { beforeValidate: [({ value, data }) => formatSlug(value || data?.title)] },
            },
            {
              name: "views",
              label: "조회수 (인기 글 순위에 사용)",
              type: "number",
              defaultValue: 0,
              admin: { hidden: true }, // 글 쓰는 화면에는 안 보인다 — 인기 글 순위 계산에만 쓰고, 숫자는 유입 관리에서 본다
              hooks: { beforeDuplicate: [() => 0] }, // 복제본 조회수는 0 부터
            },
          ],
        },
        {
          label: "요약",
          fields: [
            {
              name: "summary",
              label: "핵심 요약",
              type: "textarea",
              required: true,
              maxLength: 200,
              admin: { components: { Label: hintLabel({ title: "핵심 요약", hint: "(글 맨 위 요약 상자, 카드·검색·AI 검색 노출용, 1~2문장)", required: true, htmlFor: "field-summary" }) } },
            },
            {
              name: "keyPoints",
              label: "핵심 포인트",
              type: "array",
              maxRows: 6,
              admin: { components: { Label: hintLabel({ title: "핵심 포인트", hint: "(요약 상자 아래 불릿, 3~5개 권장)", as: "span" }) } },
              labels: { singular: "포인트", plural: "포인트" },
              fields: [{ name: "text", label: "내용", type: "text", required: true }],
            },
          ],
        },
        {
          label: "본문",
          fields: [
            {
              name: "content",
              label: "본문",
              type: "richText",
              required: true,
              // 새 글이면 템플릿 뼈대가 미리 들어간다 (함수로 두어 DB DEFAULT 로 들어가지 않게)
              defaultValue: () => buildPostTemplate(),
              admin: {
                description:
                  // 소제목(H2)에는 01, 02 번호가 자동으로 붙고, "DEFINITION | 제목" 처럼 쓰면 세로줄 앞이 작은 영문 라벨이 된다 — 화면 설명에는 넣지 않는다 (예시 틀에 이미 그렇게 들어 있어 보고 따라 쓰면 된다)
                  "새 글에는 예시 틀이 들어 있습니다.\n괄호 안의 글을 지우고 내용을 쓰세요.\n필요 없는 부분은 지워도 됩니다.\n강조 박스·단계별 안내 같은 상자는 위의 '서식 넣기' 버튼으로 넣습니다.",
              },
              editor: lexicalEditor({
                // 블로그 글에 쓰는 것만 둔다. Payload 기본 묶음(defaultEditorFeatures)에서 뺀 것:
                // 취소선 · 아래 첨자 · 위 첨자(제곱) · 코드 글씨 · 들여쓰기 · 체크 목록 · 관계(다른 문서 끼워 넣기)
                features: () => [
                  relabel(ParagraphFeature(), { label: "본문", label2: "본문" }),
                  // h2 는 목차 항목이 된다. 이름은 둘 다 "소제목" 으로 두고, 메뉴에서 앞에 "큰" · "작은" 을 붙인다 (custom.scss) — "제목 2 · 제목 3" 은 글 제목 칸과 헷갈린다
                  relabel(HeadingFeature({ enabledHeadingSizes: ["h2", "h3"] }), { label: "소제목" }),
                  BoldFeature(),
                  ItalicFeature(),
                  UnderlineFeature(),
                  relabel(AlignFeature(), { alignLeftLabel: "왼쪽 맞춤", alignCenterLabel: "가운데 맞춤", alignRightLabel: "오른쪽 맞춤", alignJustifyLabel: "양쪽 맞춤" }),
                  relabel(UnorderedListFeature(), { label: "글머리 목록" }),
                  relabel(OrderedListFeature(), { label: "번호 목록" }),
                  relabel(BlockquoteFeature(), { label: "인용문" }),
                  LinkFeature(),
                  relabel(UploadFeature({ collections: { media: { fields: [{ name: "caption", label: "사진 아래 설명 (선택)", type: "text" }] } } }), { label: "사진" }),
                  relabel(HorizontalRuleFeature(), { label: "구분선" }),
                  EXPERIMENTAL_TableFeature(),
                  QuickTableFeature(), // 영어 창 없이 바로 3×3 표를 넣는 단추 (원래 Table 단추는 custom.scss 에서 숨긴다)
                  BlocksFeature({ blocks: postBlocks }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                ],
              }),
            },
            {
              name: "images",
              label: "상단 이미지 슬라이드",
              type: "array",
              labels: { singular: "이미지", plural: "이미지" },
              fields: [{ name: "image", label: "이미지", type: "upload", relationTo: "media", required: true }],
            },
          ],
        },
        {
          label: "FAQ·출처",
          fields: [
            {
              name: "faq",
              label: "자주 묻는 질문",
              type: "array",
              labels: { singular: "질문", plural: "질문" },
              fields: [
                { name: "question", label: "질문", type: "text", required: true },
                { name: "answer", label: "답변", type: "textarea", required: true },
              ],
            },
            {
              name: "sources",
              label: "참고한 공신력 있는 자료",
              type: "array",
              labels: { singular: "출처", plural: "출처" },
              fields: [
                { name: "label", label: "자료명", type: "text", required: true, admin: { components: { Label: hintLabel({ title: "자료명", hint: "(기관명)", required: true }) } } },
                { name: "href", label: "링크", type: "text", required: true },
                { name: "description", label: "한 줄 설명", type: "text", admin: { components: { Label: hintLabel({ title: "한 줄 설명", hint: "(선택. 비우면 링크 주소가 보입니다)" }) } } },
              ],
            },
          ],
        },
        {
          label: "태그·관련 글",
          fields: [
            {
              name: "tags",
              label: "관련 검색어",
              type: "array",
              admin: { components: { Label: hintLabel({ title: "관련 검색어", hint: "(글 끝 해시태그 칩, 클릭하면 블로그 검색)", as: "span" }) } },
              labels: { singular: "태그", plural: "태그" },
              fields: [{ name: "tag", label: "태그", type: "text", required: true }],
            },
            {
              name: "related",
              label: "함께 읽으면 좋은 글",
              type: "relationship",
              relationTo: "posts",
              hasMany: true,
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    // 발행/수정 시 관련 페이지를 다시 생성
    afterChange: [
      async ({ doc, previousDoc, req, context }) => {
        if (context.disableRevalidate) return;
        // 초안 자동저장(0.5초마다)은 공개 페이지에 영향이 없으므로 건너뛴다. 발행 상태였다가 초안으로 바뀌는 경우는 갱신한다.
        if (doc._status !== "published" && previousDoc?._status !== "published") return;
        // 새 글의 빈 초안은 카테고리가 없을 수 있다
        const catId = doc.category && typeof doc.category === "object" ? doc.category.id : doc.category;
        if (!catId) return;
        const cat = await req.payload.findByID({ collection: "categories", id: catId, depth: 0 });
        // rss·사이트맵·llms.txt 도 함께 — 빠뜨리면 새 글이 사이트맵에 안 들어간다 (2026-12-03)
        const paths = ["/", "/blog", "/blog/posts", "/blog/rss.xml", "/sitemap.xml", "/llms.txt", `/blog/${cat.slug}`, `/blog/${cat.slug}/${doc.slug}`];
        if (previousDoc?.slug && previousDoc.slug !== doc.slug) paths.push(`/blog/${cat.slug}/${previousDoc.slug}`);
        await revalidate(paths, false, true);
        // 바뀐 주소를 검색엔진(빙·네이버)에 바로 알린다 (lib/indexnow.ts — 정식 도메인 연결 뒤 운영에서만). 발행을 내린 글도 알려야 검색에서 빨리 빠진다.
        // 검색 결과에 보이는 것이 바뀐 저장에만 보낸다 — 발행 상태 · 주소 · 카테고리 · 제목 · 요약 · 본문 · 핵심 포인트 · FAQ.
        // 썸네일·슬라이드·관련 글만 붙이는 저장에는 보내지 않는다 (같은 주소로 신호가 몇 분 사이 여러 번 나가면 검색엔진이 일부를 받지 않는다)
        const prevCatId = previousDoc?.category && typeof previousDoc.category === "object" ? previousDoc.category.id : previousDoc?.category;
        const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
        const searchFields = ["title", "slug", "summary", "content", "keyPoints", "faq"] as const;
        const changed =
          doc._status !== previousDoc?._status || catId !== prevCatId || searchFields.some((k) => !same(doc[k], previousDoc?.[k]));
        if (changed) await pingIndexNow(paths);
      },
    ],
    // 삭제 시에도 글 페이지(정적 생성)와 목록을 바로 갱신한다. 없으면 글 페이지가 다음 배포 때까지 남는다
    afterDelete: [
      async ({ doc, req, context }) => {
        if (context.disableRevalidate) return;
        const catId = doc.category && typeof doc.category === "object" ? doc.category.id : doc.category;
        const paths = ["/", "/blog", "/blog/posts", "/blog/rss.xml", "/sitemap.xml", "/llms.txt"];
        if (catId) {
          const cat = await req.payload.findByID({ collection: "categories", id: catId, depth: 0 });
          paths.push(`/blog/${cat.slug}`, `/blog/${cat.slug}/${doc.slug}`);
        }
        await revalidate(paths, false, true);
        await pingIndexNow(paths); // 지워진 주소도 알린다
      },
    ],
  },
};
