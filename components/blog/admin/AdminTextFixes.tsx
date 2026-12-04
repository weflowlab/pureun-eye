"use client";
// 관리자 화면에 영어로 박혀 있어 번역 설정으로 못 바꾸는 알림 문구를 한국어로 바꿔 끼운다.
// 대상 ① 사진 올리기 창에서 저장이 안 됐을 때 뜨는 "Failed to save 1 files" (Payload 코드에 영어 문장 그대로 들어 있다).
// 대상 ② 사진 자르기 창의 제목 (아래 fixCropTitle)
// 대상 ③ 목록에서 글을 골랐을 때의 "(6)개 모두 선택" 괄호 (아래 fixSelectAll)
// 알림 상자가 화면에 붙는 순간을 지켜보다가, 글자가 정해 둔 영어 문장과 똑같을 때만 바꾼다. 다른 글자는 건드리지 않는다.
// Payload 를 올려 그 문장이 번역되면 이 파일과 payload.config.ts 의 providers 한 줄을 지우면 된다.
import { useEffect, type ReactNode } from "react";

const FIXES: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Failed to save (\d+) files?$/, (m) => `사진 ${m[1]}장을 올리지 못했습니다. 빨갛게 표시된 칸을 확인해 주세요.`],
];

function fix(root: ParentNode) {
  // 알림 상자(sonner) 안의 글자만 본다
  root.querySelectorAll<HTMLElement>("[data-sonner-toast] [data-title], [data-sonner-toast] [data-content] > div").forEach((el) => {
    if (el.children.length > 0) return;
    const text = el.textContent?.trim() ?? "";
    for (const [pattern, to] of FIXES) {
      const m = text.match(pattern);
      if (!m) continue;
      // 글자 조각(텍스트 노드)의 내용만 바꾼다 — 위 fixCropTitle 과 같은 이유
      const node = el.firstChild;
      if (node?.nodeType === Node.TEXT_NODE && el.childNodes.length === 1) node.nodeValue = to(m);
      else el.textContent = to(m);
    }
  });
}

// 사진 자르기 창의 제목 — "수정 중 파일이름" 을 "사진 자르기: 파일이름" 으로. "수정 중" 번역을 바꾸면 브라우저 탭 제목("수정 중 - 글")까지 바뀌어, 이 창의 제목만 여기서 고친다
function fixCropTitle(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(".edit-upload__header h2").forEach((el) => {
    // 글자 조각(텍스트 노드)의 내용만 바꾼다 — 조각 자체를 갈아 끼우면 React 가 화면을 다시 그릴 때 어긋날 수 있다
    const first = el.firstChild;
    if (first?.nodeType === Node.TEXT_NODE && first.nodeValue === "수정 중") first.nodeValue = "사진 자르기:";
  });
}

// 목록에서 글을 골랐을 때 뜨는 "(6)개 모두 선택" — 괄호가 번역이 아니라 Payload 코드에서 붙어 나온다. 괄호만 뗀다
function fixSelectAll(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("#select-all-across-pages .btn__label").forEach((el) => {
    const node = el.firstChild;
    if (node?.nodeType !== Node.TEXT_NODE || el.childNodes.length !== 1) return;
    const to = (node.nodeValue ?? "").replace(/^\((\d+)\)/, "$1");
    if (to !== node.nodeValue) node.nodeValue = to;
    // 마우스를 올렸을 때 뜨는 풍선말에도 같은 괄호가 있다
    const button = el.closest("button");
    if (button?.title.startsWith("(")) button.title = to;
  });
}

export function AdminTextFixes({ children }: { children: ReactNode }) {
  useEffect(() => {
    const observer = new MutationObserver(() => {
      fix(document);
      fixCropTitle(document);
      fixSelectAll(document);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  return <>{children}</>;
}
