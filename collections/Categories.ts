// 글 카테고리 (진료 분야). 헤더 메뉴와 URL 경로(/blog/[category]) 에 쓰인다.
import type { CollectionConfig } from "payload";
import { revalidate } from "../lib/revalidate";
import { nextOrder } from "../lib/nextOrder";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "카테고리", plural: "카테고리" },
  access: { read: () => true },
  admin: { hideAPIURL: true, /* 개발자용 "API" 탭을 숨긴다 */ useAsTitle: "name", defaultColumns: ["name", "slug", "order"], group: "웹블로그" },
  fields: [
    { name: "name", label: "카테고리명", type: "text", required: true },
    {
      name: "slug",
      label: "URL 경로 (영문 소문자)",
      type: "text",
      required: true,
      unique: true,
      admin: { description: "예: retina 라고 쓰면 이 카테고리의 주소가 /blog/retina 가 됩니다." },
      validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9-]+$/.test(v)) || "영문 소문자, 숫자, 하이픈(-)만 쓸 수 있습니다.",
    },
    { name: "description", label: "설명", type: "textarea" },
    {
      name: "order",
      label: "메뉴 순서",
      type: "number",
      defaultValue: 0, // DB 기본값이라 그대로 둔다. 0 으로 저장하면 아래 hook 이 맨 뒤 번호로 바꾼다
      admin: { description: "1부터 시작합니다. 숫자가 작을수록 메뉴 앞쪽에 나옵니다.\n번호가 같으면 먼저 만든 항목이 앞에 나옵니다.\n0으로 두면 맨 뒤 번호가 자동으로 들어갑니다." },
      hooks: { beforeValidate: [nextOrder("categories")] },
    },
  ],
  hooks: {
    // 카테고리가 바뀌면 메뉴가 있는 모든 페이지를 다시 생성
    afterChange: [
      async ({ context }) => {
        if (!context.disableRevalidate) {
          await revalidate(["/blog"], true);
          await revalidate(["/sitemap.xml", "/llms.txt"]); // 카테고리 주소·이름이 들어간다 (app 바로 아래라 블로그 갱신에 안 묶인다)
        }
      },
    ],
    afterDelete: [
      async ({ context }) => {
        if (!context.disableRevalidate) {
          await revalidate(["/blog"], true);
          await revalidate(["/sitemap.xml", "/llms.txt"]); // 카테고리 주소·이름이 들어간다 (app 바로 아래라 블로그 갱신에 안 묶인다)
        }
      },
    ],
  },
};
