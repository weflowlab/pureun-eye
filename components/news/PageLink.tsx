"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { getLenis } from "@/components/layout/Providers";

/** 페이지를 넘기면 올라갈 자리 — 게시판 제목("푸른안과 소식") 묶음의 id (components/news/Board.tsx) */
export const BOARD_TOP_ID = "board-top";

/**
 * 게시판 페이지 번호 링크 — 누르면 목록 시작 부분(게시판 제목)까지 부드럽게 올라간다 (2026-12-04).
 * 페이지 맨 위(상단 배너)까지 올리면 다음 목록을 보려고 다시 내려야 해서 제목까지만 올린다.
 * ?page= 만 바뀌고 경로는 그대로라 Providers 의 "경로가 바뀌면 맨 위로"가 돌지 않는다. Next 기본 스크롤은 끄고(scroll={false}) 여기서 올린다.
 * 위에 고정된 메뉴바 높이만큼(+ 여유 24px) 띄워 제목이 메뉴바에 가리지 않게 한다.
 */
export default function PageLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      scroll={false}
      onClick={(e) => {
        props.onClick?.(e);
        const target = document.getElementById(BOARD_TOP_ID);
        if (!target) return;
        const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
        const offset = -(headerHeight + 24);
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { offset, duration: 1 });
        else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
      }}
    />
  );
}
