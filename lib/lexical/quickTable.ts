// 본문 편집기 "표" 넣기 단추 — 영어 창 없이 바로 3×3 표를 넣는다. 화면 쪽은 components/blog/admin/lexical/QuickTable.client.tsx.
// EXPERIMENTAL_TableFeature() 와 같이 써야 한다 (표를 그리고 고치는 일은 그 기능이 한다).
import { createServerFeature } from "@payloadcms/richtext-lexical";

export const QuickTableFeature = createServerFeature({
  feature: { ClientFeature: "@/components/blog/admin/lexical/QuickTable.client#QuickTableFeatureClient" },
  key: "quickTable",
});
