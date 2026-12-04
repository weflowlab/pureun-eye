"use client";
// 본문 편집기의 "표" 넣기 — 누르면 바로 3×3 표(첫 줄이 제목 줄)가 들어간다.
// Payload 의 표 기능(EXPERIMENTAL_TableFeature)은 넣을 때 "Create Table / Rows / Columns" 영어 창을 화면 가득 띄우는데,
// 문구가 코드에 박혀 있어 번역할 수 없고 숫자를 넣는 과정도 번거롭다. 그래서 창 없이 넣는 단추를 따로 만들고 원래 단추는 숨긴다 (custom.scss).
// 줄·칸은 표 안의 "+" 나 칸 메뉴에서 늘리고 줄인다. 표 자체(칸 · 메뉴 · 크기 조절)는 Payload 표 기능이 그대로 맡으므로 그 기능이 같이 켜져 있어야 한다.
import { INSERT_TABLE_COMMAND } from "@lexical/table";
import { createClientFeature, slashMenuBasicGroupWithItems, toolbarAddDropdownGroupWithItems } from "@payloadcms/richtext-lexical/client";

function TableIcon() {
  return (
    <svg aria-hidden="true" className="icon" fill="none" focusable="false" height="20" viewBox="0 0 20 20" width="20" xmlns="http://www.w3.org/2000/svg">
      <rect height="12" rx="1.5" stroke="currentColor" width="14" x="3" y="4" />
      <path d="M3 8h14M3 12h14M8 4v12M13 4v12" stroke="currentColor" />
    </svg>
  );
}

// 줄 3 · 칸 3, 첫 줄만 제목 줄 (첫 칸은 제목 칸으로 두지 않는다)
const insertTable = ({ editor }: { editor: { dispatchCommand: (command: typeof INSERT_TABLE_COMMAND, payload: { columns: string; rows: string; includeHeaders: { rows: boolean; columns: boolean } }) => boolean } }) => {
  editor.dispatchCommand(INSERT_TABLE_COMMAND, { columns: "3", rows: "3", includeHeaders: { rows: true, columns: false } });
};

export const QuickTableFeatureClient = createClientFeature({
  slashMenu: {
    groups: [slashMenuBasicGroupWithItems([{ Icon: TableIcon, key: "quickTable", keywords: ["table", "표"], label: "표", onSelect: insertTable }])],
  },
  toolbarFixed: {
    groups: [toolbarAddDropdownGroupWithItems([{ ChildComponent: TableIcon, key: "quickTable", label: "표", onSelect: insertTable }])],
  },
});
