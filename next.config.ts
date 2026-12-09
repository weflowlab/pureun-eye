import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import { MENU, groupHref } from "./lib/site";
import { FILES_PATH, STORAGE_BUCKET } from "./lib/objectStorage";

const nextConfig: NextConfig = {
  // 대메뉴 주소(/about 등)는 첫 하위 페이지로, 이전 주소는 새 주소로 이동
  // (대메뉴 주소가 곧 첫 페이지인 경우 — 예: /blog — 는 자기 자신으로 가는 무한 이동이 되므로 제외)
  async redirects() {
    return [
      ...MENU.filter((g) => groupHref(g) !== `/${g.slug}`).map((g) => ({ source: `/${g.slug}`, destination: groupHref(g), permanent: false })),
      { source: "/intro", destination: "/about/doctors", permanent: true },
      // 고객후기는 의료법 검토 전까지 내려 둠 → 공지사항으로
      { source: "/community/reviews", destination: "/community/notice", permanent: false },
      { source: "/community/reviews/:id", destination: "/community/notice", permanent: false },
      // 시력교정 하위 메뉴를 스마일라식 · 라섹 둘로 줄이면서 없어진 주소
      { source: "/vision/lasik", destination: "/vision/lasek", permanent: true },
      { source: "/vision/pre-care", destination: "/vision/smile", permanent: true },
      { source: "/vision/post-care", destination: "/vision/smile", permanent: true },
      { source: "/vision/fact-check", destination: "/vision/smile", permanent: true },
      { source: "/news", destination: "/community/notice", permanent: true },
      { source: "/news/:id", destination: "/community/notice/:id", permanent: true },
      { source: "/retina/referral", destination: "/community/referral", permanent: true },
    ];
  },
  // 업로드 사진 — 사이트 도메인 /files/… 를 Neon Object Storage 버킷으로 넘긴다 (lib/objectStorage.ts).
  // 버킷(싱가포르)에는 CDN 이 없어 직접 부르면 느리다 → 사이트 주소로 받고 Vercel CDN 이 캐시하게 한다.
  async rewrites() {
    const endpoint = process.env.AWS_ENDPOINT_URL_S3;
    return endpoint ? [{ source: `${FILES_PATH}/:path*`, destination: `${endpoint}/${STORAGE_BUCKET}/:path*` }] : [];
  },
  async headers() {
    return [{ source: `${FILES_PATH}/:path*`, headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=31536000" }] }];
  },
  // 이미지 최적화 끔: public/images 를 미리 WebP(가로 1600px 이하, 품질 82)로 압축해 두어
  // Vercel 이미지 최적화(/_next/image, 월 한도 있는 유료 항목)를 거칠 필요가 없다.
  // 블로그 업로드 이미지도 Payload 가 업로드 시점에 WebP·용도별 크기를 미리 만든다 (collections/Media.ts).
  // 대신 원본 파일이 그대로 전송되므로, 새 이미지를 넣을 때도 반드시 WebP로 가볍게 만들어 둘 것.
  images: {
    unoptimized: true,
  },
  experimental: {
    agentFeedback: true,
    // 루트 레이아웃이 둘(홈페이지·관리자)이라 어느 레이아웃에도 안 잡히는 주소의 404 는 app/global-not-found.tsx 가 맡는다
    globalNotFound: true,
  },
  // Payload 관리자·미리보기(draftMode)와 충돌해서 Cache Components 는 끈다.
  // 홈페이지 페이지들은 generateStaticParams 로 정적 생성되고, 블로그 글은 Payload 저장 훅의 revalidatePath 로 갱신된다.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        // Tailwind 로더는 전역 CSS에만 적용 (CSS Modules의 :global() 파싱 오류 방지)
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withPayload(nextConfig);
