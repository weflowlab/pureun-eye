"use client";
// 상담 문의 목록의 "진료 분야" 칸 (collections/Inquiries.ts subjects 의 admin.components.Cell).
// 여러 개 넣는 칸(array)은 Payload 기본 목록에서 "1 분야" 처럼 개수만 보여서, 고른 분야 이름을 쉼표로 이어 보여 준다.
export function SubjectsCell({ cellData }: { cellData?: unknown }) {
  const names = Array.isArray(cellData) ? cellData.map((row) => (row as { value?: string })?.value).filter(Boolean) : [];
  return <span>{names.length ? names.join(", ") : "-"}</span>;
}
