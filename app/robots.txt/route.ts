// /robots.txt — 검색엔진 크롤러에게 수집 허용 범위와 사이트맵 위치를 알린다 (웹블로그 기본형 webblog-base 에서 가져옴, 2026-12-04).
//
// Next 의 robots 규격(app/robots.ts)을 쓰지 않고 글자를 직접 만들어 내보낸다.
// 다음(Daum) 웹마스터 도구의 소유 확인이 robots.txt 안에 '#DaumWebMasterTool:…' 한 줄을 요구하는데,
// 그 규격으로는 이런 주석 줄을 넣을 수 없기 때문이다. 그 줄은 lib/seo.ts 의 VERIFICATION.daum 에 적으면 맨 아래에 들어간다.
import { SITE_URL, VERIFICATION } from "@/lib/seo";

// /admin 은 관리자, /api/ 는 Payload API, /next/ 는 미리보기·조회수·방문 기록용 내부 경로
const DISALLOW = ["/admin", "/api/", "/next/"];

/**
 * AI 답변엔진 크롤러 — 챗GPT·클로드·퍼플렉시티 등이 사이트를 읽고 인용해 가는 통로다.
 * '*' 로도 이미 허용되지만, 이름을 적어 두면 앞으로 누가 규칙을 손댈 때 의도가 남는다.
 *
 * 주의: robots.txt 는 가장 구체적으로 일치하는 그룹 하나만 적용된다.
 * 이름을 따로 적은 크롤러에게는 '*' 그룹의 Disallow 가 상속되지 않으므로 같은 DISALLOW 를 다시 붙여 준다 — 빼먹으면 관리자 페이지가 열린다.
 */
const AI_CRAWLERS = [
  "GPTBot", // 챗GPT 학습
  "OAI-SearchBot", // 챗GPT 검색
  "ChatGPT-User", // 챗GPT가 사용자 요청으로 즉시 열어볼 때
  "ClaudeBot", // 클로드
  "Claude-User",
  "PerplexityBot", // 퍼플렉시티
  "Perplexity-User",
  "Google-Extended", // 구글 제미나이·AI 개요
  "Applebot-Extended", // 애플 인텔리전스
  "CCBot", // Common Crawl — 여러 모델이 여기서 데이터를 받아 간다
];

const rules = ["Allow: /", ...DISALLOW.map((p) => `Disallow: ${p}`)];
const daum = VERIFICATION.daum.trim();

const BODY = [
  "User-Agent: *",
  ...rules,
  "",
  ...AI_CRAWLERS.map((a) => `User-Agent: ${a}`),
  ...rules,
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  "",
  ...(daum ? [daum, ""] : []),
].join("\n");

// 내용이 설정값과 환경변수(빌드할 때 정해짐)뿐이라 정적으로 만들어 둔다
export const dynamic = "force-static";

export function GET() {
  return new Response(BODY, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
