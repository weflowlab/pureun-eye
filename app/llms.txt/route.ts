// /llms.txt — AI 답변엔진(챗GPT·클로드·퍼플렉시티 등)이 사이트를 빠르게 파악하도록 두는 요약 파일 (2026-12-04, 웹블로그 기본형 webblog-base 에서 가져옴).
//
// 사람이 보는 페이지는 장식이 많아 요점을 뽑기 어렵다. 여기에 "어떤 병원이고, 어떤 내용이 어디에 있는지"를 평문으로 적어 두면 인용이 정확해진다.
// 구성: 병원 소개 → 의료진 → 진료 안내 페이지 → 자주묻는질문 → 웹블로그 글 목록('- [제목](주소): 요약') → 참고(사이트맵·RSS).
// - 병원 정보는 홈페이지와 같은 값(lib/site.ts · lib/doctors.ts), 자주묻는질문·블로그 글은 관리자에서 고친 내용(DB).
// - 글을 올리거나 고치면 저장 훅이 이 파일을 바로 다시 만든다. 아래 revalidate(하루)는 그 훅이 못 돈 경우의 대비다.
//   AI 크롤러가 자주 열어도 하루 한 번 넘게 DB 를 깨우지 않게 길게 둔다 (예약 글은 5분 작업이 바로 갱신한다).
// - DB 를 못 읽으면(오류) 그 부분만 빼고 나머지는 그대로 내보낸다.
import { HOURS, MENU, SITE, pageHref } from "@/lib/site";
import { CLINIC_LABEL, DOCTORS } from "@/lib/doctors";
import { getAllPosts, getCategories } from "@/lib/payload";
import { getFaqGroups } from "@/lib/notices";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 86400;

const oneLine = (t: string) => t.replace(/\s+/g, " ").trim();

function intro(): string {
  const facts = [
    `- 병원명: ${SITE.legalName} (${SITE.nameEn})`,
    `- 진료 분야: 시력교정(스마일라식·라섹), 백내장, 망막(망막클리닉 보임)`,
    `- 주소: ${SITE.address}`,
    `- 대표전화: ${SITE.tel} / 라식상담 ${SITE.lasikTel}`,
    `- 진료시간: ${HOURS.weekday.label} ${HOURS.weekday.time} / ${HOURS.saturday.label} ${HOURS.saturday.time}`,
    ...HOURS.notes.map((n) => `- ${n}`),
    `- 개원: ${SITE.since}년`,
    `- 홈페이지: ${SITE_URL}`,
    `- 웹블로그: ${SITE_URL}/blog`,
  ];
  return `# ${SITE.name}\n\n> 전주 ${SITE.name} — 시력교정·백내장·망막 전문 안과\n\n${facts.join("\n")}\n`;
}

function doctors(): string {
  const lines = DOCTORS.map((d) => `- ${d.name} ${d.title} (${CLINIC_LABEL[d.clinic]})${d.specialties.length ? `: ${d.specialties.join(", ")}` : ""}`);
  return `\n## 의료진\n\n${lines.join("\n")}\n\n자세히: ${SITE_URL}/about/doctors\n`;
}

function pages(): string {
  const groups = MENU.filter((g) => !g.hideInMenus && g.slug !== "blog").map((g) => {
    const items = g.pages.filter((p) => !p.external).map((p) => `- [${p.label}](${SITE_URL}${pageHref(g, p)})`);
    return `### ${g.label}\n\n${items.join("\n")}`;
  });
  return `\n## 진료 안내\n\n${groups.join("\n\n")}\n`;
}

async function faqs(): Promise<string> {
  try {
    const groups = await getFaqGroups();
    if (!groups.length) return "";
    const body = groups.map((g) => `### ${g.title}\n\n${g.items.map((f) => `- Q. ${oneLine(f.q)}\n  A. ${oneLine(f.a)}`).join("\n")}`).join("\n\n");
    return `\n## 자주묻는질문\n\n${body}\n`;
  } catch {
    return "";
  }
}

async function posts(): Promise<string> {
  try {
    const [list, categories] = await Promise.all([getAllPosts(), getCategories()]);
    if (!list.length) return "";
    const groups = categories
      .map((c) => {
        const items = list.filter((p) => p.category === c.slug);
        if (!items.length) return "";
        const lines = items.map(
          (p) => `- [${oneLine(p.title)}](${SITE_URL}/blog/${p.category}/${encodeURIComponent(p.slug)})${p.summary ? `: ${oneLine(p.summary)}` : ""}`,
        );
        return `### [${c.name}](${SITE_URL}/blog/${c.slug})${c.description ? `\n\n${oneLine(c.description)}` : ""}\n\n${lines.join("\n")}`;
      })
      .filter(Boolean);
    return groups.length ? `\n## 웹블로그 글\n\n${groups.join("\n\n")}\n` : "";
  } catch {
    return "";
  }
}

export async function GET() {
  const body = `${intro()}${doctors()}${pages()}${await faqs()}${await posts()}\n## 참고\n\n- 사이트맵: ${SITE_URL}/sitemap.xml\n- RSS: ${SITE_URL}/blog/rss.xml\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      // 브라우저·CDN 이 따로 오래 붙들지 않게 한다. 다시 만드는 주기는 위 revalidate 와 저장 훅이 맡는다
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
