// 공지사항 · 자주묻는질문 처음 내용 넣기 (2026-12-04, 코드에 적혀 있던 내용을 DB 로 옮김).
// 운영: migrations 의 공지사항·자주묻는질문 마이그레이션이 배포 때 한 번 부른다. 개발: GET /api/dev-seed?only=community
// 이미 글이 하나라도 있는 컬렉션은 건너뛴다 (관리자에서 고친 내용을 덮지 않게).
import type { Payload, PayloadRequest } from "payload";
import { NOTICE_SEED } from "./news";
import { FAQ_SEED } from "./faqSeed";

export async function seedCommunity(payload: Payload, req?: Partial<PayloadRequest>): Promise<{ notices: number; faqs: number }> {
  const context = { disableRevalidate: true, seed: true };
  const result = { notices: 0, faqs: 0 };

  const notices = await payload.count({ collection: "notices", req });
  if (notices.totalDocs === 0) {
    // 오래된 글부터 넣어 id 가 날짜 순서와 같게 한다
    const sorted = [...NOTICE_SEED].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
    for (const p of sorted) {
      await payload.create({
        collection: "notices",
        data: {
          title: p.title,
          category: p.category as never,
          pinned: !!p.pinned,
          date: new Date(`${p.date}T09:00:00+09:00`).toISOString(),
          body: p.body.join("\n"),
          linkLabel: p.link?.label,
          linkHref: p.link?.href,
        },
        context,
        req,
      });
      result.notices++;
    }
  }

  const faqs = await payload.count({ collection: "faqs", req });
  if (faqs.totalDocs === 0) {
    for (const [i, f] of FAQ_SEED.entries()) {
      await payload.create({ collection: "faqs", data: { ...f, order: i + 1 }, context, req });
      result.faqs++;
    }
  }

  return result;
}
