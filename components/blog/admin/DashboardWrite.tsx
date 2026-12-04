// 관리자 처음 화면 맨 위 (payload.config admin.components.beforeDashboard).
// 홈페이지 / 웹블로그를 두 상자로 나눠 들어오자마자 할 일이 보이게 한다 — 섞여 있어 어렵다는 의견 (2026-12-04).
//   홈페이지: 새 상담 문의 개수 + 상담 문의 · 팝업 바로가기
//   웹블로그: "새 글 쓰기" 큰 버튼 + 최근에 손댄 글 다섯 편 (웹블로그 기본형 webblog-base 의 처음 화면)
// 서버 컴포넌트라 Payload 가 넘겨주는 payload 로 바로 읽는다. 읽기에 실패해도 버튼은 그대로 보인다.
import Link from "next/link";
import type { Payload } from "payload";

type RecentPost = { id: number | string; title?: string | null; _status?: string | null; updatedAt?: string | null };

// 관리자 화면의 다른 날짜(payload.config.ts 의 dateFormat "yyyy.MM.dd HH:mm")와 같은 모양 — 예: 2026.11.24 16:01
const fmt = (iso?: string | null) => {
  if (!iso) return "";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}`;
};

export async function DashboardWrite({ payload }: { payload?: Payload }) {
  let recent: RecentPost[] = [];
  let newInquiries: number | null = null;
  if (payload) {
    const [posts, inquiries] = await Promise.allSettled([
      payload.find({ collection: "posts", limit: 5, sort: "-updatedAt", depth: 0, draft: true, select: { title: true, _status: true, updatedAt: true } }),
      payload.count({ collection: "inquiries", where: { status: { equals: "new" } } }),
    ]);
    if (posts.status === "fulfilled") recent = posts.value.docs as RecentPost[];
    if (inquiries.status === "fulfilled") newInquiries = inquiries.value.totalDocs;
  }

  return (
    <div className="dash-start">
      <section className="dash-write" aria-label="홈페이지 바로가기">
        <div className="dash-write__head">
          <div>
            <h2 className="dash-write__title">홈페이지</h2>
            <p className="dash-write__desc">
              {newInquiries === null ? "상담 문의, 공지사항, 자주묻는질문, 팝업을 관리합니다." : newInquiries > 0 ? (
                <>
                  아직 연락하지 않은 상담 문의가 <strong className="dash-write__count">{newInquiries}건</strong> 있습니다.
                </>
              ) : (
                "새로 들어온 상담 문의가 없습니다."
              )}
            </p>
          </div>
          <div className="dash-write__actions dash-write__actions--five">
            <Link href="/admin/collections/inquiries" className="dash-write__btn dash-write__btn--primary" prefetch={false}>
              상담 문의
            </Link>
            <Link href="/admin/collections/notices" className="dash-write__btn" prefetch={false}>
              공지사항
            </Link>
            <Link href="/admin/collections/faqs" className="dash-write__btn" prefetch={false}>
              자주묻는질문
            </Link>
            <Link href="/admin/collections/popups" className="dash-write__btn" prefetch={false}>
              팝업
            </Link>
            <a href="/" target="_blank" rel="noopener noreferrer" className="dash-write__btn">
              홈페이지 보기
            </a>
          </div>
        </div>
      </section>

      <section className="dash-write" aria-label="웹블로그 바로가기">
        <div className="dash-write__head">
          <div>
            <h2 className="dash-write__title">웹블로그</h2>
            <p className="dash-write__desc">글을 쓰고 발행하면 블로그에 바로 올라갑니다.</p>
          </div>
          <div className="dash-write__actions">
            <Link href="/admin/collections/posts/create" className="dash-write__btn dash-write__btn--primary" prefetch={false}>
              새 글 쓰기
            </Link>
            <Link href="/admin/collections/posts" className="dash-write__btn" prefetch={false}>
              글 목록
            </Link>
            <a href="/blog" target="_blank" rel="noopener noreferrer" className="dash-write__btn">
              블로그 보기
            </a>
          </div>
        </div>

        {recent.length > 0 && (
          <div className="dash-write__recent">
            <h3 className="dash-write__label">최근에 손댄 글</h3>
            <ul>
              {recent.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/collections/posts/${p.id}`} prefetch={false}>
                    <span className={`dash-write__status${p._status === "published" ? " is-published" : ""}`}>{p._status === "published" ? "발행됨" : "임시 저장"}</span>
                    <span className="dash-write__post">{p.title || "제목 없음"}</span>
                    <span className="dash-write__date">{fmt(p.updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
