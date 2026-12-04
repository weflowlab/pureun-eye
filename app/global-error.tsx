"use client"; // 오류 화면은 클라이언트 컴포넌트여야 한다 (Next.js 규칙)
// 맨 바깥 오류 화면 — 레이아웃까지 실패했을 때(예: 병원 정보를 DB 에서 못 읽을 때) Next.js 기본 화면
// (영어 "This page couldn't load", 어두운 모드에서는 검은 바탕)을 대신한다. 사이트 쪽 · 관리자 쪽 어디서 나든 여기로 온다.
// 웹블로그 기본형(webblog-base)에서 가져와 푸른안과 남색으로 맞췄다 (2026-12-04).
// 레이아웃을 통째로 갈아 끼우는 화면이라 html · body 를 직접 그리고, 사이트 CSS 가 실려 있지 않을 수 있어 모양은 모두 인라인 스타일로 둔다.
// 본문 자리에서만 난 오류는 app/(site)/error.tsx 가 먼저 받는다 (머리줄·바닥글이 남는다).
import { useEffect } from "react";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const button: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "13px 28px",
    borderRadius: 999,
    border: 0,
    font: "inherit",
    fontSize: 16,
    fontWeight: 600,
    textDecoration: "none",
    cursor: "pointer",
  };

  return (
    <html lang="ko">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background: "#fff",
          color: "#111418",
          fontFamily: 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif',
          textAlign: "center",
          wordBreak: "keep-all",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24, lineHeight: 1.45, fontWeight: 700, letterSpacing: "-0.02em" }}>
            일시적인 오류가 발생했습니다.
            <br />
            잠시 후 다시 시도해 주세요.
          </h1>
          <p style={{ margin: "14px 0 28px", fontSize: 15, lineHeight: 1.7, color: "#6b7380" }}>
            같은 화면이 계속 나오면 조금 뒤에 다시 접속해 주세요.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
            <button type="button" onClick={() => retry()} style={{ ...button, background: "#152c6b", color: "#fff" }}>
              다시 시도
            </button>
            {/* 일부러 일반 링크 — 화면 틀이 통째로 실패한 상태라 처음 화면을 새로 불러와야 한다 */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ ...button, background: "#f1f3f6", color: "#111418" }}>
              처음 화면으로
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
