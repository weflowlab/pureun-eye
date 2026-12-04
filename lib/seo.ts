// 검색엔진 등록 값 한곳 모음 (2026-12-04, 웹블로그 기본형 webblog-base 의 site.config.ts verification 을 옮겨 옴).
// 정식 도메인을 연결한 뒤 각 검색엔진에서 받은 값을 여기에 넣고 다시 배포한다. 빈 값이면 해당 태그·줄이 나가지 않는다.
//   - 네이버 서치어드바이저: 사이트 추가 → "HTML 태그" 방식의 content 값을 naver 에 → 소유확인 → 사이트맵(/sitemap.xml)·RSS(/blog/rss.xml) 제출
//   - 구글 서치콘솔: URL 접두어 속성 추가 → "HTML 태그" 의 content 값을 google 에 → 소유확인 → 사이트맵 제출
//   - 다음 웹마스터 도구: 발급받은 "#DaumWebMasterTool:…" 한 줄을 그대로 daum 에 → /robots.txt 맨 아래에 들어간다
//   - 빙 웹마스터 도구: 사이트 추가 → 사이트맵 제출 (IndexNow 는 아래 열쇠로 자동)

import type { Metadata } from "next";
import { SITE } from "@/lib/site";

/** 사이트 공개 주소 (끝 슬래시 없음). 배포 환경마다 달라 환경변수에서 읽는다 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "https://pureun-eye.vercel.app").replace(/\/$/, "");

// ── 링크 공유(카카오톡·문자·페이스북 등) 카드 ──────────────────────────────
// 메타데이터는 얕게 합쳐져서, 하위 페이지가 openGraph 를 쓰면 루트의 이미지·주소가 통째로 사라진다.
// 그래서 openGraph 를 쓰는 곳은 모두 shareMeta() 를 거쳐 로고 이미지·주소를 매번 같이 넣는다.

/** 공유 카드 기본 이미지: 로고 (public/og.png, 1200×630) */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: `${SITE.name} 로고` };

/** 메인(및 기본) 공유 문구. 의료광고 금지 표현(최고·최초·유일 등)은 쓰지 않는다 */
export const SHARE = {
  title: `전주 ${SITE.name}`,
  description: `스마일라식·라섹, 백내장, 망막클리닉 보임. ${SITE.shortAddress} · ${SITE.tel}`,
};

/** 메뉴 페이지별 공유 설명 (/{group}/{page}). 없으면 "병원명 메뉴명 안내" */
export const PAGE_DESCRIPTIONS: Record<string, string> = {
  "/about/intro": `${SITE.name} 병원 소개와 진료 분야를 안내합니다.`,
  "/about/doctors": `${SITE.name} 의료진의 진료 분야와 약력을 안내합니다.`,
  "/about/equipment": `${SITE.name}의 검사·수술 장비를 소개합니다.`,
  "/about/location": `${SITE.shortAddress}. 오시는 길과 진료시간을 안내합니다.`,
  "/vision/smile": "스마일라식 수술 방법과 수술 대상, 수술 전후 과정을 안내합니다.",
  "/vision/lasek": "라섹 수술 방법과 수술 대상, 회복 과정을 안내합니다.",
  "/cataract/about": "백내장의 증상과 검사, 수술 과정을 안내합니다.",
  "/cataract/iol": "인공수정체 탈구의 원인과 치료 방법을 안내합니다.",
  "/retina/boim": "망막클리닉 보임의 진료 분야를 안내합니다.",
  "/retina/floaters": "비문증의 원인과 검사, 치료 방법을 안내합니다.",
  "/retina/detachment": "망막박리의 증상과 검사, 치료 방법을 안내합니다.",
  "/retina/vascular": "망막혈관질환의 종류와 검사, 치료 방법을 안내합니다.",
  "/retina/uveitis": "포도막염의 증상과 검사, 치료 방법을 안내합니다.",
  "/retina/diabetic": "당뇨망막병증의 진행 단계와 검사, 치료 방법을 안내합니다.",
  "/retina/macular": "황반변성의 증상과 검사, 치료 방법을 안내합니다.",
  "/community/notice": `${SITE.name}의 진료 일정 변경 등 공지사항입니다.`,
  "/community/faq": `${SITE.name}에 자주 묻는 질문과 답변입니다.`,
  "/contact/online": `${SITE.name} 온라인 상담 신청. 전화 상담 ${SITE.tel}`,
};

type ShareInput = {
  title: string;
  description?: string;
  /** 이 페이지 주소 (예: "/vision/smile"). 공유 카드를 눌렀을 때 가는 곳 */
  path: string;
  /** 글 썸네일 등. 없으면 로고 */
  images?: { url: string; width?: number; height?: number; alt?: string }[];
  siteName?: string;
  type?: "website" | "article";
  publishedTime?: string;
};

/** openGraph·twitter 를 함께 만든다. 이미지가 없으면 로고를 넣는다 */
export function shareMeta({ title, description, path, images, siteName = SITE.name, type = "website", publishedTime }: ShareInput): Pick<Metadata, "openGraph" | "twitter"> {
  const imgs = images?.length ? images : [OG_IMAGE];
  return {
    openGraph: {
      type,
      locale: "ko_KR",
      siteName,
      url: path,
      title,
      description,
      images: imgs,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    } as Metadata["openGraph"],
    twitter: { card: "summary_large_image", title, description, images: imgs.map((i) => i.url) },
  };
}

export const VERIFICATION = {
  /** 네이버 소유확인 meta content 값 */
  naver: "",
  /** 구글 소유확인 meta content 값 */
  google: "",
  /** 다음 robots.txt 인증 줄 (예: "#DaumWebMasterTool:abcd…:xyz") */
  daum: "",
};

/**
 * IndexNow 열쇠. 같은 글자가 담긴 public/{열쇠}.txt 가 https://도메인/{열쇠}.txt 로 열려야 사이트 주인이 보낸 신호로 인정된다.
 * 숨길 값이 아니다 (누구나 그 주소로 열어 볼 수 있다). 바꾸려면 public 의 파일 이름·내용도 같이 바꾼다.
 */
export const INDEXNOW_KEY = "0c0484687355206727e3ada76dfac251";
