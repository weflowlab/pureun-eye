import { DOCTORS } from "@/lib/doctors";
import { MENU } from "@/lib/site";

/**
 * 병원 촬영 사진 (2026-12-01 수령, 65장 중 골라 씀). public/images/photo/{이름}.webp (+ -800.webp)
 * 원본 → webp 변환은 scripts/convert-photos.py, 어떤 원본을 썼는지도 거기 PICKS 에 있다.
 * 자리(라벨) → 사진 규칙. 여기 맞는 라벨은 Placeholder 의 stock 옵션과 무관하게 항상 이 사진을 쓴다 (스톡보다 우선).
 * 병원 사진으로 대체가 안 되는 자리(눈 클로즈업·환자 생활 사진)는 규칙을 두지 않아 lib/stock.ts 의 스톡이 그대로 나온다.
 */
type PhotoKey =
  | "exterior-autumn" // 건물 외관, 가을 은행나무
  | "exterior-sign" // 옥상 간판 클로즈업
  | "exterior-front" // 건물 정면 세로
  | "team-sofa" // 의료진 8인 단체 (소파)
  | "team-desk" // 의료진 8인 단체 (인포데스크)
  | "room-visiontest" // 시력검사실
  | "device-autoref" // 자동굴절검사기
  | "or-wide-1" // 수술실 전경 1
  | "or-wide-2" // 수술실 전경 2
  | "exam-01" // 검안 장비 + 직원 (남성 환자)
  | "exam-02" // 검안 장비 (여성 환자, 검사실)
  | "consult-01" // 상담 장면 (유리 너머)
  | "consult-02" // 상담 장면 (안구 모형 설명)
  | "smile-hero" // 스마일라식 장비 (ZEISS VisuMax, 병원 제공 제품 사진)
  | "lasek-surface" // 라섹 수술 원리 (AI 3D 그림, 2026-12-03)
  | "lasek-hero" // 라섹 장비 (Alcon EX500 엑시머 레이저, 병원 제공 제품 사진 675px)
  | "eye-cross-section" // 정상 눈의 단면 (AI 3D 그림, 2026-12-02)
  // ↓ AI 3D 설명 그림 (docs/image-prompts.md 1~6번, 원본 ~/Desktop/pureun-photos/3d)
  | "smile-lenticule"
  | "lens-normal"
  | "lens-cataract"
  | "pupil-dilated"
  | "iol-normal"
  | "iol-dislocated"
  | "vitreous-normal"
  | "vitreous-liquefied"
  | "pvd-weiss-ring"
  | "rd-rhegmatogenous"
  | "rd-tractional"
  | "rd-exudative"
  | "uveitis-anterior"
  | "uveitis-intermediate"
  | "uveitis-posterior"
  | "fundus-normal"
  | "fundus-arterial-occlusion"
  | "fundus-venous-occlusion"
  | "fundus-npdr"
  | "fundus-pdr"
  | "macula-normal"
  | "macula-dry"
  | "macula-wet"
  | "symptom-eye-pain"
  | "symptom-red-eye"
  | `doctor-${string}`;

const photo = (key: PhotoKey) => `/images/photo/${key}.webp`;

// 서브페이지 상단 배너: 대메뉴별
const BANNER_BY_GROUP: Record<string, PhotoKey> = {
  about: "exterior-sign",
  vision: "exam-02",
  cataract: "doctor-kim-han-gyu-clinic", // 진료 장면 (수술실 전경 or-wide-1 은 환자 다리가 보여 뺌)
  retina: "doctor-cha-dong-min-clinic-2",
  // 상담 장면(유리 너머, 가로로 넓은 구도). consult-02 는 인물이 크게 잡혀 PC 의 납작한 배너에서 머리 · 손이 같이 안 들어가 바꿈 (2026-12-03)
  community: "consult-01",
  contact: "consult-01",
};

/**
 * 칸보다 사진이 커서 잘릴 때 어느 부분을 남길지 (CSS object-position).
 * 건물 사진은 위쪽(간판·건물), 단체 사진은 얼굴 높이를 남긴다. 원장 정면 프로필은 Placeholder 가 따로 위쪽 기준으로 처리.
 */
const FOCUS: Partial<Record<PhotoKey, string>> = {
  "exterior-autumn": "50% 22%",
  "exterior-sign": "40% 0%", // 간판 윗부분까지 보이게 맨 위 기준, 폰처럼 좁은 칸에서 간판 왼쪽 끝까지 들어오게 가로 40%
  "exterior-front": "50% 0%",
  "team-sofa": "50% 35%",
  "team-desk": "50% 40%",
  // 상단 배너처럼 아주 넓은 칸에 들어가는 사람 사진: 얼굴이 잘리지 않게 위쪽을 남긴다
  "doctor-cha-dong-min-clinic-2": "50% 28%",
  "doctor-kim-han-gyu-clinic": "50% 32%",
  "doctor-yoo-tae-young-surgery": "85% 50%", // 메인 클리닉 패널(PC 세로로 좁은 칸)에서 오른쪽에 있는 원장 얼굴이 잘리지 않게
  "doctor-yoon-sang-won-surgery": "50% 20%", // 납작한 띠 칸에서 얼굴이 잘리지 않게 위쪽을 남긴다
  "exam-02": "30% 30%", // 왼쪽 두 사람(검사받는 분 · 직원)이 가운데 오게
  "consult-02": "50% 35%",
  "consult-01": "50% 55%", // 배너(PC)에서 헤더 아래로 머리부터 책상 위 손까지 들어오게
};

/** 사진 경로 → object-position (지정이 없으면 undefined = 가운데) */
export function photoFocus(src: string): string | undefined {
  const key = src.match(/\/images\/photo\/([a-z0-9-]+?)(?:-800)?\.webp$/)?.[1] as PhotoKey | undefined;
  return key ? FOCUS[key] : undefined;
}

// 라벨 → 사진 (위에서부터 먼저 맞는 규칙)
const RULES: [RegExp, PhotoKey][] = [
  // 메인 비주얼 슬라이드 (시력교정 · 백내장 · 망막 · 의료진)
  [/^메인 비주얼 1$/, "exam-02"],
  [/^메인 비주얼 2$/, "doctor-kim-han-gyu-surgery"],
  [/^메인 비주얼 3$/, "doctor-cha-dong-min-clinic"],
  [/^메인 비주얼 4$/, "team-sofa"], // 인포데스크 단체(team-desk)는 모든 페이지 상담 띠에 쓰므로
  // 메인 진료과목 패널 · 썸네일
  [/^시력교정 클리닉 대표 이미지/, "doctor-kang-haeng-ku-surgery"], // 병원 요청 (2026-12-16)
  [/^푸른 백내장 노안센터 대표 이미지/, "doctor-yoo-tae-young-surgery"], // 병원 요청 (2026-12-16)
  [/^망막클리닉 보임 대표 이미지/, "doctor-park-young-myoung-clinic"],
  [/^시력교정$/, "exam-02"],
  [/^백내장$/, "doctor-kang-haeng-ku-surgery"],
  [/^망막클리닉 보임$/, "doctor-cha-dong-min-clinic"],
  [/^의료진$/, "team-sofa"],
  // 메인 대표 치료 슬라이드 (스톡 없이: 수술은 수술 장면, 질환은 3D 설명 그림)
  [/^스마일라식$/, "smile-lenticule"],
  [/^라섹$/, "lasek-surface"], // docs/image-prompts.md 12번
  [/^백내장 수술$/, "lens-cataract"],
  [/^인공수정체 탈구$/, "iol-dislocated"],
  [/^망막박리$/, "rd-rhegmatogenous"],
  [/^당뇨망막병증$/, "fundus-npdr"],
  [/^황반변성$/, "macula-wet"],
  [/^프리미엄 백내장 수술$/, "doctor-kim-han-gyu-clinic"],
  [/^레이저 백내장 수술$/, "or-wide-2"],
  // 메인 33가지 검사 카드 · 검사 소개
  [/^수술 전 정밀 검사 진료 사진$/, "exam-01"],
  [/^수술 전 정밀 검사/, "exam-01"],
  [/^시력 · 굴절 검사$/, "device-autoref"],
  [/^각막 검사$/, "exam-02"],
  [/^안구 구조 · 기능 검사$/, "doctor-yoon-sang-won-clinic"],
  [/^망막 · 시신경 검사$/, "doctor-eun-jun-soo-clinic"],
  [/^(망막 검사|비문증 안저검사)$/, "doctor-kim-han-gyu-clinic-2"],
  [/^수술 후 정기 검진$/, "doctor-yoo-tae-young-consult"],
  // 병원 소개
  [/^병원 전경 이미지$/, "exterior-autumn"],
  // 상단 배너(exterior-sign) 바로 아래라 다른 외관 사진. 세로 사진(exterior-front)은 넓은 칸에서 하늘만 보여 가로 사진으로
  [/^병원 전경 대표 사진$/, "exterior-autumn"],
  [/^진료이념 대표 이미지$/, "team-sofa"],
  [/^상담 안내 배경$/, "consult-02"],
  [/(진료이념|진료 철학) 배경$/, "room-visiontest"], // 단체사진 두 장은 대표 이미지·상담 띠에 쓰여 공간 사진으로
  [/^검사실$/, "room-visiontest"],
  [/^진료실$/, "doctor-park-young-myoung-consult"],
  [/^수술실$/, "or-wide-2"],
  [/^망막클리닉 보임 (전경)?$/, "doctor-kim-han-gyu-clinic-2"],
  [/^망막클리닉 BOIM 전경$/, "doctor-kim-han-gyu-clinic-2"],
  [/^시력교정 진료 사진$/, "doctor-yoo-tae-young-clinic"],
  [/^백내장 진료 사진$/, "doctor-kang-haeng-ku-surgery"],
  [/^망막클리닉 보임 진료 사진$/, "doctor-cha-dong-min-clinic"],
  // 띠 배경
  [/^진료시간 배경$/, "room-visiontest"],
  [/^상담 문의 띠 배경$/, "team-desk"], // 모든 페이지 푸터 위 상담 띠: 인포데스크 단체사진 (2026-12-02 결정)
  // 진료과목 소개 (1번 자리만 병원 사진, 2번 생활 사진은 스톡 유지)
  [/^푸른 백내장 노안센터 1$/, "doctor-kim-han-gyu-clinic"],
  [/^프리미엄 백내장 수술이란\? 1$/, "doctor-yoon-sang-won-clinic-2"],
  [/^고난이도 백내장 수술$/, "doctor-yoon-sang-won-surgery"],
  [/^레이저 백내장 경험 이미지$/, "doctor-kang-haeng-ku-surgery"],
  [/^FACT CHECK 대표 이미지$/, "consult-02"],
  // 시력교정 수술 페이지 (스마일라식 · 라섹): 병원이 준 장비 사진 (VisuMax · EX500, 흰 배경)
  [/^스마일라식 대표 이미지$/, "smile-hero"],
  [/^라섹 대표 이미지$/, "lasek-hero"],
  // AI 로 만든 안구 3D 설명 그림 (docs/image-prompts.md, 원본은 ~/Desktop/pureun-photos/3d)
  [/^정상 눈의 단면 이미지$/, "eye-cross-section"],
  [/^스마일라식 수술 원리 이미지$/, "smile-lenticule"],
  [/^정상 수정체$/, "lens-normal"],
  [/^백내장 수정체$/, "lens-cataract"],
  [/^동공 확대$/, "pupil-dilated"],
  [/^정상 위치의 인공수정체$/, "iol-normal"],
  [/^탈구된 인공수정체$/, "iol-dislocated"],
  [/^정상 유리체$/, "vitreous-normal"],
  [/^유리체 액화 · 혼탁$/, "vitreous-liquefied"],
  [/^후유리체박리 · 바이스링$/, "pvd-weiss-ring"],
  [/^열공성 망막박리$/, "rd-rhegmatogenous"],
  [/^견인성 망막박리$/, "rd-tractional"],
  [/^삼출성 망막박리$/, "rd-exudative"],
  [/^앞포도막염$/, "uveitis-anterior"],
  [/^중간포도막염$/, "uveitis-intermediate"],
  [/^뒤포도막염$/, "uveitis-posterior"],
  [/^(정상 망막 혈관|정상 망막)$/, "fundus-normal"],
  [/^망막동맥폐쇄$/, "fundus-arterial-occlusion"],
  [/^망막정맥폐쇄$/, "fundus-venous-occlusion"],
  [/^비증식성 당뇨망막병증$/, "fundus-npdr"],
  [/^증식성 당뇨망막병증$/, "fundus-pdr"],
  [/^정상 황반$/, "macula-normal"],
  [/^건성 황반변성$/, "macula-dry"],
  [/^습성 황반변성$/, "macula-wet"],
  [/^눈 통증 이미지$/, "symptom-eye-pain"],
  [/^충혈 이미지$/, "symptom-red-eye"],
  [/^수술 후 검진 사진$/, "doctor-yoo-tae-young-consult"],
  [/^스마일라식 전후 관리 사진$/, "doctor-yoon-sang-won-surgery"], // 병원 요청 JJPREYE_047 (2026-12-16)
  // 백내장 수술 과정 단계 (진단 → 검사 → 계획 → 회복)
  [/^진단 및 상담$/, "consult-02"],
  [/^정밀 검사와 눈 상태 확인$/, "exam-01"],
  [/^수술 계획과 인공수정체 선택$/, "doctor-park-young-myoung-consult"],
  [/^수술 후 회복 관리$/, "doctor-yoo-tae-young-consult"],
  // 질환 페이지(백내장·망막) 진단 과정·치료 카드: 같은 페이지 안에서 사진이 겹치지 않게 배분
  [/^(산동 안저검사|산동 망막 검사)$/, "doctor-cha-dong-min-clinic"],
  [/^안압검사$/, "exam-01"],
  [/^(문진|문진 · 시력검사)$/, "consult-02"],
  [/^정밀 검사$/, "exam-02"],
  [/^감별 진단$/, "doctor-yoon-sang-won-clinic-2"],
  [/^(진단 · 치료 계획|진단 · 수술 계획|맞춤 수술 계획)$/, "doctor-park-young-myoung-consult"],
  [/^건성 황반변성 관리$/, "doctor-cha-dong-min-surgery-2"], // 병원 요청 JJPREYE_048 (2026-12-16)
  [/^(수술 후 관리|비문증 경과 관찰)$/, "doctor-yoo-tae-young-consult"],
  // (푸터 위 상담 띠가 consult-01 이라 카드에는 다른 상담 사진을)
  [/^전신 질환 관리$/, "doctor-kim-han-gyu-clinic"],
  [/^원인 치료$/, "consult-02"],
  [/^스테로이드 치료$/, "doctor-cha-dong-min-clinic-3"], // 포도막염 "원인이 불분명한 경우" — 병원 요청 JJPREYE_023 (2026-12-16)
  [/^(레이저 광응고술|범망막 레이저 광응고술|망막 레이저 치료|방벽 레이저 치료)$/, "doctor-eun-jun-soo-clinic"],
  [/^(안구 내 주사 치료|습성 황반변성 주사 치료)$/, "doctor-eun-jun-soo-surgery"],
  [/^공막돌륭술$/, "doctor-park-young-myoung-surgery"],
  // 치료 카드 한 줄은 모두 같은 종류(수술 장면 사진)로 — 흰 배경 장비 컷이 섞이면 들쭉날쭉해 보인다
  [/^유리체절제술$/, "doctor-kim-han-gyu-surgery"],
  [/^비문증 유리체절제술$/, "doctor-cha-dong-min-surgery"],
  [/^수정체 제거와 렌즈 삽입$/, "doctor-kang-haeng-ku-surgery"],
  [/^인공수정체 공막 고정술$/, "doctor-kim-han-gyu-surgery"],
  [/^인공수정체 교체술$/, "doctor-yoon-sang-won-surgery"],
  // 메인 소식 카드 — 지금은 쓰지 않는다 (2026-12-04 부터 대표 이미지를 안 올린 공지는 글자만 있는 카드). 규칙은 남겨 둔다
  [/^2026년 진료 시간 변경 안내$/, "exterior-sign"],
  [/^비급여 진료비용 안내입니다\.$/, "doctor-park-young-myoung-consult"],
  [/^온라인 진료 예약 서비스 오픈$/, "consult-02"],
];

// "{이름} {직함}" / "{이름} {직함} 사진" / "{이름} 프로필" → 정면 프로필
const DOCTOR_BY_NAME = new Map(DOCTORS.map((d) => [d.name, d.slug]));
const DOCTOR_LABEL = /^(\S+) (?:원장|대표원장|프로필)(?: 사진)?$/;

/** 라벨에 맞는 병원 사진 경로 (없으면 null) */
// 망막클리닉 보임 장비 목록(라벨 "Zeiss VISUCAM FAG" 등) → 장비 사진 (public/images/equipment, 800px 변형 없음)
const EQUIP_PHOTO: Record<string, string> = {
  "Zeiss VISUCAM FAG": "/images/equipment/visucam-fag.webp",
  "Zeiss Visulas 532s": "/images/equipment/visulas-532s.webp",
};

export function photoFor(label: string): string | null {
  if (EQUIP_PHOTO[label]) return EQUIP_PHOTO[label];
  const doc = label.match(DOCTOR_LABEL);
  if (doc) {
    const slug = DOCTOR_BY_NAME.get(doc[1]);
    if (slug) return photo(`doctor-${slug}`);
  }
  const banner = label.match(/^(.+) 상단 배경$/);
  if (banner) {
    const group = MENU.find((g) => g.pages.some((p) => p.label === banner[1]));
    return group && BANNER_BY_GROUP[group.slug] ? photo(BANNER_BY_GROUP[group.slug]) : null;
  }
  const rule = RULES.find(([re]) => re.test(label));
  return rule ? photo(rule[1]) : null;
}
