import type { SubPageProps } from "@/components/sub/pages";
import SubLayout from "@/components/sub/SubLayout";
import ContentBlock from "@/components/diseases/common/ContentBlock";
import { playfairItalic } from "@/lib/fonts";
import { HOURS, SITE } from "@/lib/site";
import styles from "./contact.module.css";

// 전화기(채워진 수화기) · 카카오톡 말풍선 · 네이버 N 심볼
const PhoneIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
  </svg>
);
const KakaoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 3C6.48 3 2 6.51 2 10.84c0 2.8 1.86 5.26 4.66 6.65l-.95 3.48c-.08.3.26.54.52.37l4.15-2.74c.53.07 1.07.11 1.62.11 5.52 0 10-3.51 10-7.87S17.52 3 12 3z" />
  </svg>
);

const NaverIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M16.27 12.85 7.38 0H0v24h7.73V11.15L16.62 24H24V0h-7.73z" />
  </svg>
);

/** 상담 문의: 왼쪽 안내 문구 · 전화/카카오톡/네이버 예약 버튼 | 오른쪽 연락처·진료시간. 상담 양식은 병원에 상담사가 없어 뺐다 (2026-12-16, ConsultForm.tsx 는 남겨 둠) */
export default function OnlinePage({ path }: SubPageProps) {
  return (
    <SubLayout path={path}>
      <ContentBlock>
        <div className={`${styles.wrap} ${playfairItalic.variable}`}>
          {/* 왼쪽: 안내 */}
          <div className={styles.side} suppressHydrationWarning data-aos="fade-up">
            <p className={styles.brand}>Pureun Eye Clinic</p>
            <h2 className={styles.title}>
              <span>궁금한 점을</span>
              <strong>편하게 물어보세요</strong>
            </h2>
            <p className={styles.desc}>
              전화와 카카오톡으로 문의하시거나
              <br />
              네이버에서 바로 예약하실 수 있습니다.
            </p>

            <div className={styles.btns}>
              <a href={`tel:${SITE.tel}`} className={`${styles.btn} ${styles.call}`}>
                <PhoneIcon />
                전화하기
              </a>
              <a href={SITE.kakaoUrl} target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.kakao}`}>
                <KakaoIcon />
                카카오톡 상담
              </a>
              <a href={SITE.naverBookingUrl} target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.naver}`}>
                <NaverIcon />
                네이버 예약
              </a>
            </div>
          </div>

          {/* 오른쪽: 연락처 · 진료시간 */}
          <div className={styles.infoCard} suppressHydrationWarning data-aos="fade-up" data-aos-delay="100">
            <dl className={styles.info}>
              <div>
                <dt>대표전화</dt>
                <dd>{SITE.tel}</dd>
              </div>
              <div>
                <dt>라식상담</dt>
                <dd>{SITE.lasikTel}</dd>
              </div>
              {[HOURS.weekday, HOURS.saturday].map((h) => (
                <div key={h.label}>
                  <dt>{h.label}</dt>
                  <dd>
                    {h.time.split(" / ").map((t) => (
                      <span key={t} className={styles.timeLine}>
                        {t}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            <ul className={styles.notes}>
              {HOURS.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </ContentBlock>
    </SubLayout>
  );
}
