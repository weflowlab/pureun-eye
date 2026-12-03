import type { ReactNode } from "react";

/**
 * 시력교정 수술 페이지 원고 (스마일라식 · 라섹 공통 틀). 모양은 질환 페이지(components/clinic/disease)와 같은 스타일을 쓴다.
 * 섹션 순서: 소개 → 수술대상 → 수술원리 → 비교표 → 장비 → 프로세스 → 주의사항·사후관리 → 신뢰 포인트 → FAQ
 * 제목의 *별표* 부분은 굵게 강조. 사진 자리는 라벨 문자열로 두고 lib/photos.ts 에서 실제 사진을 연결한다.
 */
export type Procedure = {
  path: string;
  /** 상단 배너 설명 */
  description: ReactNode;
  intro: {
    /** 두 줄 제목 (둘째 줄이 파란 강조) */
    line1: string;
    line2: string;
    desc: ReactNode;
    /** 넓은 사진 자리 라벨 (lib/photos.ts). 흰 배경 제품 사진이면 imageFit: contain */
    image: string;
    imageFit?: "cover" | "contain";
    /** 상담 버튼. href 가 http 로 시작하면 새 창(네이버 예약 등) */
    cta: { label: string; href: string };
    /** 핵심 수치 (없으면 생략) */
    stats?: { value: string; label: string }[];
  };
  candidates: { title: string; sub?: ReactNode; items: { icon: ReactNode; title: string; desc: ReactNode }[] };
  principle: {
    title: string;
    sub?: ReactNode;
    /** 그림 두 개 나란히 (사진 라벨 또는 SVG 노드) + 알약 라벨 */
    figures: { image?: string; node?: ReactNode; label: string }[];
    steps: { title: string; desc: ReactNode }[];
  };
  compare: { title: string; sub?: ReactNode; head: string[]; rows: string[][]; highlight: number; note?: ReactNode };
  equipment: {
    title: string;
    sub?: ReactNode;
    /** model 은 lib/equipment.ts 의 model 과 같아야 사진·제조사가 붙는다 */
    items: { role: string; name: string; model: string }[];
  };
  process: { title: string; sub?: ReactNode; steps: { title: string; desc: ReactNode; time: string }[] };
  aftercare: {
    title: string;
    sub?: ReactNode;
    /** 왼쪽 사진 (없으면 목록 두 개를 나란히) */
    image?: string;
    imageTag?: string;
    imageCaption?: string;
    pre: { icon: ReactNode; text: string }[];
    post: { icon: ReactNode; text: string }[];
    /** text 의 "\n" 은 줄바꿈 */
    schedule?: { icon: ReactNode; when: string; text: string }[];
  };
  /** 신뢰 포인트 (남색 띠) */
  trust: { title: string; items: { num: string; unit?: string; title: string; desc: string }[] };
  faq: { q: string; a: ReactNode }[];
};
