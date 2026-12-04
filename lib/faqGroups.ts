// 자주묻는질문 분야 (관리자 선택지 · 사이트 칩 순서). 분야를 늘리려면 여기에 한 줄 추가한다.
// collections/Faqs.ts 가 import 하므로 서버 전용 모듈(server-only)을 끌어오지 않게 따로 둔다.
// 선택지가 바뀌면 운영 DB 변경 이력(migrations)도 새로 만들어야 한다 (Postgres 에서는 선택지가 enum 타입이다).
export const FAQ_GROUPS = ["진료 · 예약", "시력교정", "백내장", "망막"] as const;
export type FaqGroup = (typeof FAQ_GROUPS)[number];
