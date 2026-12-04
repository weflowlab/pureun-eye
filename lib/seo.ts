// 검색엔진 등록 값 한곳 모음 (2026-12-04, 웹블로그 기본형 webblog-base 의 site.config.ts verification 을 옮겨 옴).
// 정식 도메인을 연결한 뒤 각 검색엔진에서 받은 값을 여기에 넣고 다시 배포한다. 빈 값이면 해당 태그·줄이 나가지 않는다.
//   - 네이버 서치어드바이저: 사이트 추가 → "HTML 태그" 방식의 content 값을 naver 에 → 소유확인 → 사이트맵(/sitemap.xml)·RSS(/blog/rss.xml) 제출
//   - 구글 서치콘솔: URL 접두어 속성 추가 → "HTML 태그" 의 content 값을 google 에 → 소유확인 → 사이트맵 제출
//   - 다음 웹마스터 도구: 발급받은 "#DaumWebMasterTool:…" 한 줄을 그대로 daum 에 → /robots.txt 맨 아래에 들어간다
//   - 빙 웹마스터 도구: 사이트 추가 → 사이트맵 제출 (IndexNow 는 아래 열쇠로 자동)

/** 사이트 공개 주소 (끝 슬래시 없음). 배포 환경마다 달라 환경변수에서 읽는다 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "https://pureun-eye.vercel.app").replace(/\/$/, "");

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
