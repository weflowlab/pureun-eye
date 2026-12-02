import styles from "./procedure.module.css";

type Props = {
  /** smile: 각막 속 렌티큘 + 2mm 절개 / lasek: 상피 제거 + 표면 절삭 */
  variant: "smile" | "lasek";
};

/** 각막 단면 모식도 (SVG). 색은 CSS 변수(브랜드 파랑)를 따르고, 글자에는 흰 테두리를 둘러 선과 겹쳐도 읽힌다 */
export default function CorneaDiagram({ variant }: Props) {
  return (
    <svg viewBox="0 0 520 280" role="img" aria-label="각막 단면 모식도" className={styles.diagram}>
      {/* 각막 바깥 표면 · 안쪽 경계 */}
      <path d="M40 240 C 140 60, 380 60, 480 240" className={styles.dgLine} />
      <path d="M70 270 C 160 110, 360 110, 450 270" className={styles.dgLine} />

      {variant === "smile" ? (
        <>
          {/* 렌티큘: 각막 실질 가운데의 얇은 원반 */}
          <path d="M150 150 C 200 108, 320 108, 370 150 C 320 136, 200 136, 150 150 Z" className={styles.dgFill} />
          {/* 2mm 절개: 렌티큘 가장자리에서 표면으로 */}
          <path d="M370 150 L 404 118" className={styles.dgDash} />
          <circle cx="406" cy="116" r="5" className={styles.dgDot} />
          <text x="420" y="110" className={styles.dgLabelStrong}>
            2mm 절개
          </text>
          <text x="260" y="86" textAnchor="middle" className={styles.dgLabel}>
            각막 상피 · 보우만층 보존
          </text>
          <text x="260" y="182" textAnchor="middle" className={styles.dgLabelPoint}>
            렌티큘(교정량)
          </text>
        </>
      ) : (
        <>
          {/* 엑시머 레이저 → 상피를 걷어낸 가운데 표면의 얕은 절삭 */}
          <rect x="205" y="18" width="110" height="30" rx="8" className={styles.dgPill} />
          <text x="260" y="38" textAnchor="middle" className={styles.dgPillText}>
            엑시머 레이저
          </text>
          <g className={styles.dgDash}>
            <path d="M232 48 L 200 100" />
            <path d="M260 48 L 260 100" />
            <path d="M288 48 L 320 100" />
          </g>
          <path d="M150 112 C 200 92, 320 92, 370 112 C 320 122, 200 122, 150 112 Z" className={styles.dgFill} />
          <path d="M40 240 C 140 60, 380 60, 480 240" className={styles.dgEpi} />
          <text x="60" y="110" className={styles.dgLabel}>
            상피층
          </text>
          <text x="60" y="128" className={styles.dgCaption}>
            (Brush 제거 → 3~4일 재생)
          </text>
          <text x="260" y="150" textAnchor="middle" className={styles.dgLabelPoint}>
            교정 부위
          </text>
        </>
      )}
    </svg>
  );
}
