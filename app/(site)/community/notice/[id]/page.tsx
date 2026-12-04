import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Loading from "@/components/common/Loading";
import ContentBlock from "@/components/news/ContentBlock";
import SubLayout from "@/components/sub/SubLayout";
import NewsDetail from "@/components/news/NewsDetail";
import { getNotice, getNotices } from "@/lib/notices";
import { SITE } from "@/lib/site";
import { shareMeta } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

/** 모든 게시글을 빌드 시 정적 생성. 새 글은 처음 열릴 때 만들어지고, 관리자에서 고치면 저장 훅(collections/Notices.ts)이 다시 만든다 */
export async function generateStaticParams() {
  return (await getNotices()).map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await getNotice(Number(id));
  if (!post) return { title: SITE.name };
  const title = `${post.title} | ${SITE.name}`;
  const description = `${SITE.name} 공지사항`;
  return { title, description, ...shareMeta({ title, description, path: `/community/notice/${id}` }) };
}

/** 공지사항 상세 페이지. 없는 글은 Suspense 밖에서 notFound() 해 진짜 404 상태 코드를 돌려준다 */
export default async function NewsDetailPage({ params }: Props) {
  if (!(await getNotice(Number((await params).id)))) notFound();
  return (
    <SubLayout path="/community/notice">
      <ContentBlock>
        <Suspense fallback={<Loading />}>
          <NewsDetailContent params={params} />
        </Suspense>
      </ContentBlock>
    </SubLayout>
  );
}

// id에 맞는 게시글 렌더
async function NewsDetailContent({ params }: Props) {
  const post = await getNotice(Number((await params).id));
  if (!post) notFound();

  // 목록(최신순) 기준 이전 글 = 더 오래된 글, 다음 글 = 더 최근 글
  const list = await getNotices();
  const i = list.findIndex((p) => p.id === post.id);
  return <NewsDetail post={post} basePath="/community/notice" prev={list[i + 1]} next={list[i - 1]} />;
}
