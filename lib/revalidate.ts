// Payload 저장 훅에서 Next 페이지 캐시를 갱신한다.
// next/cache 를 최상위에서 import 하면 Payload CLI(generate:types 등)가 Next 런타임까지 로드해 깨지므로 지연 import.
// 글 저장 훅에서 부를 때는 예약 발행 목록 캐시(lib/schedule.ts)도 함께 무효로 만든다 — 예약 시각을 새로 정하거나 바꾼 것을 5분 작업이 알게
export async function revalidate(paths: string[], layout = false, schedule = false) {
  const { revalidatePath, revalidateTag } = await import("next/cache");
  if (schedule) revalidateTag("scheduled-posts", { expire: 0 });
  for (const p of paths) {
    // 레이아웃 갱신은 폴더 구조대로 묶음 이름까지 적어야 닿는다 — 홈페이지·블로그는 app/(site) 아래라 "/blog" 가 아니라 "/(site)/blog".
    // "/blog" 로 보내면 아무 페이지도 갱신되지 않아, 의료진·카테고리·병원 정보를 저장해도 블로그가 최대 1시간 예전 화면이었다
    // (2026-12-04 운영 모드에서 확인: "/blog" → 계속 HIT, "/(site)/blog" → MISS 로 새로 만듦. node_modules/next/dist/docs 의 revalidatePath.md "route groups")
    if (layout) revalidatePath(`/(site)${p === "/" ? "" : p}`, "layout");
    else revalidatePath(p);
  }
}
