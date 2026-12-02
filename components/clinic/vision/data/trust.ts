import { SITE } from "@/lib/site";
import type { Procedure } from "../procedure/types";

/** 시력교정 페이지 공통 신뢰 포인트 (남색 띠). 질환 페이지의 백내장·망막 문구와 같은 형식 — 수치는 병원 확인 필요 */
export const VISION_TRUST: Procedure["trust"] = {
  title: "*푸른안과 시력교정 클리닉*이 함께합니다",
  items: [
    { num: String(SITE.since), unit: "년부터", title: "이어온 시력교정", desc: "개원 때부터 라식 · 라섹, 스마일까지 꾸준히 수술해 왔습니다." },
    { num: "33", unit: "가지", title: "수술 전 정밀 검사", desc: "각막부터 망막까지 확인한 뒤에만 수술을 권합니다." },
    { num: "2", unit: "종", title: "수술별 전용 레이저", desc: "VisuMax 펨토초 · EX500 엑시머 레이저를 수술에 맞게 씁니다." },
    { num: "AFTER", title: "수술 후 정기 관리", desc: "다음날부터 6개월까지 집도의가 경과를 확인합니다." },
  ],
};
