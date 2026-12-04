// 표시 순서(order) 칸 — 1부터 센다. 0 이거나 비워서 저장하면 지금 가장 큰 번호 다음 번호를 넣어 맨 뒤에 놓는다.
// 칸의 기본값은 0 그대로다 (기본값을 바꾸면 DB 구조 변경이 되어 변경 이력을 새로 만들어야 한다). 그래서 화면에서는 0 으로 보이다가 저장하는 순간 번호가 들어간다.
import type { CollectionSlug, FieldHook } from "payload";

export const nextOrder =
  (collection: CollectionSlug): FieldHook =>
  async ({ value, req }) => {
    if (typeof value === "number" && value > 0) return value;
    const { docs } = await req.payload.find({ collection, sort: "-order", limit: 1, depth: 0, req });
    const max = Number((docs[0] as { order?: number | null } | undefined)?.order ?? 0);
    return (Number.isFinite(max) ? max : 0) + 1;
  };
