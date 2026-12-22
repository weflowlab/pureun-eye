// 이미지 업로드 컬렉션. 글 썸네일, 본문 이미지, 의료진 사진, 배너, 메인 팝업에 사용.
// 저장소: Neon Object Storage 접속 정보가 있으면 버킷, 아니면 BLOB_READ_WRITE_TOKEN 이 있으면 Vercel Blob (payload.config.ts 의 플러그인이 staticDir 대신 처리), 둘 다 없으면 public/media.
import path from "path";
import { fileURLToPath } from "url";
import type { CollectionConfig } from "payload";
import { fileUrl, storageEnabled } from "../lib/objectStorage";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "이미지", plural: "이미지 보관함" },
  access: { read: () => true },
  // 왼쪽 메뉴·대시보드에서는 뺀다 (group: false) — 사진은 글·팝업·의료진 화면에서 바로 올리고 고르면 되고, 메뉴에 따로 있으면 헷갈린다는 의견 (2026-12-04).
  // 화면 주소(/admin/collections/media)와 사진 고르기 창은 그대로 동작한다
  admin: { hideAPIURL: true, /* 개발자용 "API" 탭을 숨긴다 */ group: false, defaultColumns: ["filename", "alt", "updatedAt"] }, // 목록에는 파일 이름 · 사진 설명 · 수정한 날짜만
  upload: {
    // 버킷·Blob 을 쓸 때는 로컬 폴더를 비워 둔다. public/media 를 그대로 두면 같은 이름의 스톡 파일 때문에 업로드 파일명에 "-1" 이 붙는다.
    staticDir: storageEnabled || process.env.BLOB_READ_WRITE_TOKEN ? path.resolve(dirname, "../.payload-media-tmp") : path.resolve(dirname, "../public/media"),
    // 사진만 올릴 수 있다 — 동영상 · 문서는 막는다. 동영상 한 편이 글 수백 편만큼 저장 공간을 차지해서, 동영상은 유튜브 등에 올리고 링크로 넣는다
    mimeTypes: ["image/*"],
    // 업로드 시점에 가볍게 저장: 원본은 가로 1600px 이하로 줄이고 WebP(품질 82)로 변환.
    // next/image 최적화(/_next/image)를 꺼 두었으므로(next.config) 여기서 만든 파일이 그대로 나간다.
    resizeOptions: { width: 1600, withoutEnlargement: true },
    formatOptions: { format: "webp", options: { quality: 82 } },
    // 용도별 리사이즈 (썸네일 카드 / 본문 / OG). 전부 WebP
    imageSizes: [
      { name: "thumbnail", width: 480, height: 480, position: "centre", formatOptions: { format: "webp", options: { quality: 82 } } },
      { name: "card", width: 800, height: 800, position: "centre", formatOptions: { format: "webp", options: { quality: 82 } } },
      { name: "content", width: 1200, height: undefined, formatOptions: { format: "webp", options: { quality: 82 } } },
      { name: "og", width: 1200, height: 630, position: "centre", formatOptions: { format: "webp", options: { quality: 82 } } },
    ],
    // 관리자 사진 목록의 미리보기 주소. 크기 이름("thumbnail")만 주면 Payload 가 DB 에 저장된 주소가 사이트 안 경로(/files/…)일 때
    // /api/media/file/… 로 바꿔 버리는데, 버킷을 쓰면 그 경로는 사진을 내주지 않아 500 이 난다 → 버킷 주소를 직접 만든다.
    adminThumbnail: ({ doc }) => {
      const thumb = (doc.sizes as { thumbnail?: { filename?: string; url?: string } } | undefined)?.thumbnail;
      if (!storageEnabled) return thumb?.url ?? null; // Blob·로컬은 DB 에 저장된 주소 그대로
      const name = thumb?.filename ?? (doc.filename as string | undefined);
      return name ? fileUrl(`media/${name}`) : null;
    },
    focalPoint: true,
  },
  fields: [
    {
      name: "alt",
      label: "사진 설명",
      type: "text",
      required: true,
      admin: {
        components: {
          Label: {
            path: "@/components/blog/admin/HintLabel#HintLabel",
            clientProps: { title: "사진 설명", hint: "(사진에 무엇이 있는지 한 줄로. 검색엔진·AI와 화면을 읽어 주는 프로그램이 이 글을 읽습니다)", required: true, htmlFor: "field-alt" },
          },
        },
      },
    },
    // 화면에서는 숨긴다 — 이 칸은 사이트 어디에도 쓰이지 않는다. 사진 아래 설명(캡션)은 본문에 사진을 넣을 때 그 자리에서 따로 적는다
    // (collections/Posts.ts 의 UploadFeature · components/blog/post/RichTextContent.tsx). 칸을 지우면 DB 구조 변경이 되어 남겨 둔다
    { name: "caption", label: "캡션", type: "text", admin: { hidden: true, disableListColumn: true, disableListFilter: true } },
  ],
};
