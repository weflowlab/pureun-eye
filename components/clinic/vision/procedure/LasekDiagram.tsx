import styles from "./procedure.module.css";

/**
 * 라섹 수술 원리 그림 (SVG): 각막 실질 위에 상피층이 덮여 있고, 가운데 상피를 Brush 로 걷어낸 자리에
 * 엑시머 레이저가 표면을 교정한다. 그 위에 치료용 렌즈를 얹는다.
 * 라벨은 안내선 위쪽에 두고 흰 테두리(paint-order)를 둘러 선과 겹쳐도 읽히게 한다.
 */
export default function LasekDiagram() {
  const halo = { paintOrder: "stroke" as const, stroke: "#fff", strokeWidth: 6, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 1000 560" role="img" aria-label="라섹 수술 원리: 상피 제거 후 표면 교정" className={styles.diagram}>
      <defs>
        <linearGradient id="lasekBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d63d8" stopOpacity="0.28" />
          <stop offset="1" stopColor="#1d63d8" stopOpacity="0.03" />
        </linearGradient>
        {/* 상피층 가운데(걷어낸 부분)만 가리는 마스크 */}
        <mask id="lasekEpi">
          <rect width="1000" height="560" fill="#fff" />
          <rect x="337" y="0" width="326" height="560" fill="#000" />
        </mask>
      </defs>

      {/* 각막 실질 */}
      <path d="M60 520 C 200 220, 800 220, 940 520 L 940 560 L 60 560 Z" fill="#eef3fa" />
      <path d="M60 590 C 200 290, 800 290, 940 590" fill="none" stroke="#9fb3d1" strokeWidth="2" />

      {/* 레이저 교정(절삭) 부위: 표면 바로 아래 중앙 */}
      <path d="M337 315 C 400 299, 600 299, 663 315 C 600 327, 400 327, 337 315 Z" fill="#edc47c" stroke="#d9a94f" strokeWidth="1.5" />

      {/* 상피층: 표면 곡선 그대로, 가운데만 걷어냄 */}
      <path d="M60 520 C 200 220, 800 220, 940 520" fill="none" stroke="#2c77b8" strokeWidth="9" strokeLinecap="round" mask="url(#lasekEpi)" />
      <path d="M337 315 C 400 299, 600 299, 663 315" fill="none" stroke="#2c77b8" strokeWidth="2.5" strokeDasharray="7 7" opacity="0.55" />

      {/* 치료용 렌즈: 표면보다 조금 큰 호 */}
      <path d="M40 520 C 190 200, 810 200, 960 520" fill="none" stroke="#152c6b" strokeWidth="3" opacity="0.8" strokeLinecap="round" />

      {/* 엑시머 레이저 빔 */}
      <path d="M470 92 L 530 92 L 650 306 L 350 306 Z" fill="url(#lasekBeam)" />
      <g stroke="#1d63d8" strokeWidth="1.5" opacity="0.5">
        <path d="M482 100 L 392 300" />
        <path d="M500 100 L 500 300" />
        <path d="M518 100 L 608 300" />
      </g>
      <rect x="430" y="48" width="140" height="44" rx="10" fill="#1d63d8" />
      <text x="500" y="77" textAnchor="middle" fill="#fff" fontSize="19" fontWeight="700">
        엑시머 레이저
      </text>

      {/* 안내선 */}
      <g fill="none" strokeWidth="2">
        <path d="M192 376 L 150 272 L 60 272" stroke="#2c77b8" />
        <path d="M821 366 L 870 262 L 960 262" stroke="#152c6b" />
        <path d="M500 322 L 500 440 L 560 440" stroke="#b7892f" />
        <path d="M300 362 L 240 480 L 60 480" stroke="#5b6b86" />
      </g>
      <circle cx="192" cy="376" r="6" fill="#2c77b8" />
      <circle cx="821" cy="366" r="6" fill="#152c6b" />
      <circle cx="500" cy="322" r="6" fill="#b7892f" />
      <circle cx="300" cy="362" r="6" fill="#5b6b86" />

      {/* 라벨: 모두 안내선 위에 */}
      <g fontSize="21" fontWeight="700" style={halo}>
        <text x="60" y="240" fill="#2c77b8">
          상피층
        </text>
        <text x="60" y="264" fontSize="15" fontWeight="500" fill="#4a5675">
          Brush로 제거 → 3~4일 재생
        </text>
        <text x="960" y="252" textAnchor="end" fill="#152c6b">
          치료용 렌즈
        </text>
        <text x="566" y="432" fill="#b7892f">
          레이저 교정 부위
        </text>
        <text x="60" y="472" fill="#5b6b86">
          각막 실질
        </text>
      </g>
    </svg>
  );
}
