// 의료진 컬렉션. 글 하단 작성자 카드(이름·직함·사진·전문 분야·한 줄 소개·약력)에 쓰인다. 의료진 별도 페이지는 없다.
// 홈페이지 의료진소개 페이지(lib/doctors.ts)와는 별개다.
import type { CollectionConfig } from "payload";
import { revalidate } from "../lib/revalidate";
import { formatSlug } from "../lib/formatSlug";
import { nextOrder } from "../lib/nextOrder";


export const Doctors: CollectionConfig = {
  slug: "doctors",
  labels: { singular: "의료진", plural: "의료진" },
  access: { read: () => true },
  admin: { hideAPIURL: true, /* 개발자용 "API" 탭을 숨긴다 */
    useAsTitle: "name",
    defaultColumns: ["name", "title", "order"],
    group: "웹블로그",
    description: "블로그 글 하단 '이 글을 쓴 의료진' 카드와 블로그 메인 의료진 소개에 표시됩니다.\n홈페이지 의료진소개 페이지와는 별개입니다.",
  },
  fields: [
    { name: "name", label: "이름", type: "text", required: true },
    {
      name: "slug",
      label: "URL 경로",
      type: "text",
      unique: true,
      // 화면에서는 숨긴다 — 의료진 따로 페이지가 없어 이 주소는 방문자에게 보이지 않고, 사이트 안에서 의료진을 구분하는 이름표로만 쓰인다. 이름으로 자동으로 만들어진다
      admin: { hidden: true },
      hooks: {
        beforeValidate: [
          async ({ value, data, originalDoc, req }) => {
            // 이미 만들어진 값은 그대로 둔다 (칸이 숨겨져 있어 수정 때는 값이 넘어오지 않는다)
            if (!value && originalDoc?.slug) return originalDoc.slug;
            const base = formatSlug(value || data?.name);
            if (!base) return base;
            // 이름이 같은 의료진이 이미 있으면 뒤에 -2, -3 … 을 붙여 겹치지 않게 한다.
            // 이 값은 사이트 안에서 의료진을 구분하는 이름표일 뿐이라, 화면에 보이는 이름에는 숫자가 붙지 않는다
            let slug = base;
            for (let n = 2; n < 100; n++) {
              const found = await req.payload.find({
                collection: "doctors",
                where: { and: [{ slug: { equals: slug } }, ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : [])] },
                limit: 1,
                depth: 0,
                req,
              });
              if (found.totalDocs === 0) break;
              slug = `${base}-${n}`;
            }
            return slug;
          },
        ],
      },
    },
    { name: "title", label: "직함", type: "text", required: true, defaultValue: "원장" },
    { name: "photo", label: "프로필 사진", type: "upload", relationTo: "media" },
    {
      name: "specialties",
      label: "전문 분야",
      type: "array",
      labels: { singular: "분야", plural: "분야" },
      fields: [{ name: "value", label: "분야", type: "text", required: true }],
    },
    { name: "bio", label: "한 줄 소개", type: "textarea" },
    {
      name: "career",
      label: "약력",
      type: "array",
      labels: { singular: "항목", plural: "항목" },
      fields: [{ name: "value", label: "약력", type: "text", required: true }],
    },
    {
      name: "order",
      label: "표시 순서",
      type: "number",
      defaultValue: 0, // DB 기본값이라 그대로 둔다 (바꾸면 DB 구조 변경이 된다). 0 으로 저장하면 아래 hook 이 맨 뒤 번호로 바꾼다
      admin: { position: "sidebar", description: "1부터 시작합니다. 숫자가 작을수록 앞에 나옵니다.\n번호가 같으면 먼저 만든 항목이 앞에 나옵니다.\n0으로 두면 맨 뒤 번호가 자동으로 들어갑니다." },
      hooks: { beforeValidate: [nextOrder("doctors")] },
    },
  ],
  hooks: {
    afterChange: [
      async ({ context }) => {
        if (context.disableRevalidate) return;
        // 작성자 카드가 글마다 들어가므로 글 페이지 전체를 갱신
        await revalidate(["/blog"], true);
      },
    ],
  },
};
