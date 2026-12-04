// IndexNow — 글을 발행·수정·삭제하면 "이 주소가 바뀌었다"고 검색엔진에 바로 알린다 (2026-12-04, 웹블로그 기본형 webblog-base 에서 가져옴).
// 받는 곳: 빙(ChatGPT 검색이 빙 결과를 쓴다)·네이버·얀덱스 등. 구글과 다음은 받지 않는다 — 그쪽은 사이트맵으로 챙긴다.
//
// 열쇠: lib/seo.ts 의 INDEXNOW_KEY. 같은 글자가 담긴 public/{열쇠}.txt 가 https://도메인/{열쇠}.txt 로 열려야 인정된다.
// 보내는 곳: 공통 주소(api.indexnow.org — 참여 검색엔진끼리 나눠 갖는다)와 네이버 주소 두 곳. 국내는 네이버가 주력이라 직접 한 번 더 보낸다.
// 운영 사이트에서만, 그리고 정식 도메인을 연결한 뒤에만 보낸다 — 로컬·미리보기 배포와 *.vercel.app 주소에서는 아무것도 하지 않는다.
// 실패해도 글 저장은 그대로 되어야 하므로 오류는 삼키고, 4초 안에 답이 없으면 끊는다.
import { INDEXNOW_KEY, SITE_URL } from "./seo";

const ENDPOINTS = ["https://api.indexnow.org/indexnow", "https://searchadvisor.naver.com/indexnow"];

// 같은 주소는 10분 안에 한 번만 보낸다 — 글 여러 편을 연달아 올리면 목록 주소(/blog · /blog/posts · 카테고리)가 글마다 다시 나가기 때문.
// 서버가 켜져 있는 동안만 기억하는 표라 완벽하지는 않지만, 연달아 올리는 경우는 대부분 걸러진다
const SENT = new Map<string, number>();
const THROTTLE_MS = 10 * 60 * 1000;

/** paths: 사이트 기준 경로("/blog", "/blog/카테고리/글") — revalidate 에 넘기는 목록에서 사람이 보는 페이지만 골라 준다 */
export async function pingIndexNow(paths: string[]): Promise<void> {
  if (!INDEXNOW_KEY || process.env.VERCEL_ENV !== "production") return;
  let host: string;
  try {
    host = new URL(SITE_URL).hostname;
  } catch {
    return;
  }
  if (host === "localhost" || host.endsWith(".vercel.app")) return; // 정식 도메인 연결 전
  try {
    const now = Date.now();
    const urlList = [...new Set(paths)]
      .filter((p) => !/\.(xml|txt)$/.test(p)) // 사이트맵·RSS·llms.txt 는 알릴 대상이 아니다
      .map((p) => `https://${host}${p === "/" ? "/" : encodeURI(p)}`)
      .filter((u) => now - (SENT.get(u) ?? 0) > THROTTLE_MS);
    if (!urlList.length) return;
    for (const u of urlList) SENT.set(u, now);
    const body = JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`, urlList });
    await Promise.allSettled(
      ENDPOINTS.map((url) =>
        fetch(url, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body, signal: AbortSignal.timeout(4000) }),
      ),
    );
  } catch {
    /* 신호를 못 보내도 글 저장은 되어야 한다 */
  }
}
