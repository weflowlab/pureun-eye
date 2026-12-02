import type { ComponentType } from "react";
import type { SubPageProps } from "@/components/sub/pages";
import LasekPage from "./LasekPage";
import SmilePage from "./SmilePage";

/** 시력교정 클리닉 경로 → 페이지 컴포넌트 (components/sub/pages.tsx의 PAGES에 병합). 하위 메뉴는 스마일라식 · 라섹 두 개 */
export const VISION_PAGES: Record<string, ComponentType<SubPageProps>> = {
  "/vision/smile": SmilePage,
  "/vision/lasek": LasekPage,
};
