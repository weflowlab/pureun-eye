// 자주묻는질문 컬렉션 (2026-12-04). 홈페이지 커뮤니티 > 자주묻는질문(/community/faq)에 쓰인다.
// 사이트는 lib/notices.ts(getFaqGroups)로 읽는다. 처음 내용은 lib/faqSeed.ts 의 FAQ_SEED. 블로그 메인의 FAQ 는 '블로그 메인' 에서 따로 관리한다.
import type { CollectionConfig } from "payload";
import { revalidate } from "../lib/revalidate";
import { nextOrder } from "../lib/nextOrder";
import { FAQ_GROUPS } from "../lib/faqGroups";

const refresh = async (context: Record<string, unknown>) => {
  if (!context.disableRevalidate) await revalidate(["/community/faq", "/llms.txt"]); // llms.txt 에도 질문이 들어간다
};

export const Faqs: CollectionConfig = {
  slug: "faqs",
  labels: { singular: "자주묻는질문", plural: "자주묻는질문" },
  access: { read: () => true },
  admin: {
    hideAPIURL: true, // 개발자용 "API" 탭을 숨긴다
    useAsTitle: "question",
    defaultColumns: ["question", "group", "order"],
    group: "홈페이지",
    description: "홈페이지 커뮤니티 > 자주묻는질문에 나오는 질문입니다.\n분야별로 묶여 나오고, 같은 분야 안에서는 표시 순서대로 나옵니다.",
    pagination: { defaultLimit: 50 },
  },
  defaultSort: "order",
  fields: [
    {
      name: "group",
      label: "분야",
      type: "select",
      required: true,
      options: FAQ_GROUPS.map((g) => ({ label: g, value: g })),
    },
    { name: "question", label: "질문", type: "text", required: true },
    {
      name: "answer",
      label: "답변",
      type: "textarea",
      required: true,
      admin: { rows: 5, description: "줄을 바꾸면 사이트에서도 그대로 줄이 바뀝니다." },
    },
    {
      type: "row",
      fields: [
        {
          name: "linkLabel",
          label: "답변 아래 링크 이름 (선택)",
          type: "text",
          admin: { width: "50%", placeholder: "예: 오시는 길", description: "뒤에 '자세히 보기 →' 가 붙습니다." },
        },
        { name: "linkHref", label: "링크 주소", type: "text", admin: { width: "50%", placeholder: "예: /about/location" } },
      ],
    },
    {
      name: "order",
      label: "표시 순서",
      type: "number",
      defaultValue: 0, // 0 으로 저장하면 아래 hook 이 맨 뒤 번호로 바꾼다
      admin: { position: "sidebar", description: "1부터 시작합니다. 숫자가 작을수록 앞에 나옵니다.\n번호가 같으면 먼저 만든 항목이 앞에 나옵니다.\n0으로 두면 맨 뒤 번호가 자동으로 들어갑니다." },
      hooks: { beforeValidate: [nextOrder("faqs")] },
    },
  ],
  hooks: {
    afterChange: [({ context }) => refresh(context)],
    afterDelete: [({ context }) => refresh(context)],
  },
};
