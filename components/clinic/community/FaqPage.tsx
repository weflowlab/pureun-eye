import { Phone } from "lucide-react";
import type { SubPageProps } from "@/components/sub/pages";
import SubLayout from "@/components/sub/SubLayout";
import ContentBlock from "@/components/diseases/common/ContentBlock";
import ConsultButton from "@/components/clinic/contact/ConsultButton";
import { playfairItalic } from "@/lib/fonts";
import { SITE } from "@/lib/site";
import { getFaqGroups } from "@/lib/notices";
import FaqBoard from "./FaqBoard";
import styles from "./community.module.css";

/** 커뮤니티 — 자주묻는질문: 제목 → 분야 칩 + 펼침 목록 → 문의 안내. 질문은 관리자 '홈페이지 → 자주묻는질문' (lib/notices.ts) */
export default async function FaqPage({ path }: SubPageProps) {
  const groups = await getFaqGroups();
  return (
    <SubLayout path={path}>
      <ContentBlock>
        <div className={`${styles.head} ${playfairItalic.variable}`} suppressHydrationWarning data-aos="fade-up">
          <p className={styles.brand}>Pureun Eye Clinic</p>
          <h2 className={styles.title}>
            <strong>자주 묻는</strong> 질문
          </h2>
          <p className={styles.sub}>
            진료와 수술에 대해 많이 물어보시는 내용을{" "}
            <br className="mo_block" />
            분야별로 모았습니다.
          </p>
        </div>

        <FaqBoard groups={groups} />

        {/* 문의 안내 */}
        <div className={styles.ask}>
          <div>
            <p className={styles.askTitle}>찾으시는 질문이 없나요?</p>
            <p className={styles.askDesc}>궁금한 점을 남겨 주시면 친절히 안내해 드립니다.</p>
          </div>
          <div className={styles.askBtns}>
            <a href={`tel:${SITE.tel}`} className={styles.askBtn}>
              <Phone size={18} strokeWidth={2} aria-hidden />
              전화하기
            </a>
            <ConsultButton className={`${styles.askBtn} ${styles.askPrimary}`}>상담 신청하기</ConsultButton>
          </div>
        </div>
      </ContentBlock>
    </SubLayout>
  );
}
