import Link from "next/link";
import { SITE } from "@/lib/site";
import { getNotices } from "@/lib/notices";
import { HomeHead, HomeSection, Inner } from "./HomeSection";
import home from "./home.module.css";
import styles from "./NewsSection.module.css";

/** 푸른안과 소식(공지사항): 공통 머리(전체보기) + 최신 3건 카드 (관리자 '홈페이지 → 공지사항') */
export default async function NewsSection() {
  const NEWS = (await getNotices()).slice(0, 3);
  // 전체보기: PC는 머리 우측, 폰은 카드 아래 가운데
  const moreBtn = (
    <Link href="/community/notice" className={`${home.btn} ${home.btnGhost}`}>
      공지사항 전체보기 <span aria-hidden="true">→</span>
    </Link>
  );

  return (
    <HomeSection tone="tint">
      <Inner>
        <HomeHead
          eyebrow="NEWS"
          title={
            <>
              {SITE.name} <b>새소식</b>
            </>
          }
          sub="진료 일정과 병원 소식을 안내해 드립니다."
          action={moreBtn}
          actionClassName={home.pcOnly}
        />

        <ul className={styles.list}>
          {NEWS.map((n, i) => (
            <li key={n.id} suppressHydrationWarning data-aos="fade-up" data-aos-delay={String(100 * i)}>
              {/* 대표 이미지는 관리자에서 올린 글만. 안 올린 글은 글자만 있는 카드 (분류 · 날짜 · 제목 · 본문 첫 줄) */}
              <Link href={`/community/notice/${n.id}`} className={`${home.card} ${home.cardLift} ${styles.item} ${n.image ? "" : styles.textOnly}`}>
                {n.image && (
                  <div className={styles.thumb}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={n.image.url} alt={n.image.alt} loading="lazy" className={styles.thumbImg} />
                  </div>
                )}
                <div className={styles.body}>
                  <p className={styles.date}>
                    {!n.image && n.category && <span className={styles.cat}>{n.category}</span>}
                    {n.date}
                  </p>
                  <p className={styles.title}>{n.title}</p>
                  {!n.image && <p className={styles.excerpt}>{n.body.find((line) => line.trim())}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className={home.moOnly}>{moreBtn}</div>
      </Inner>
    </HomeSection>
  );
}
