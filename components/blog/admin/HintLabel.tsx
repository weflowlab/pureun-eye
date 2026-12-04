/**
 * 칸 이름 + 아랫줄 설명 — "핵심 요약 *" 다음 줄에 "(글 맨 위 요약 상자 …)" 를 옅게 붙인다.
 * Payload 기본 이름표는 이름 전체 뒤에 빨간 별(필수)을 달아서, 설명까지 이름에 넣으면 별이 설명 끝에 붙는다.
 * 그래서 이름과 설명을 따로 받아 별을 이름 바로 옆에 둔다. 쓰는 법은 collections/Posts.ts 의 hintLabel().
 * 모양(.field-hint)은 app/(payload)/custom.scss.
 */
export function HintLabel({ title, hint, required, htmlFor, path, as = "label" }: {
  title: string;
  hint: string;
  required?: boolean;
  /** 이 이름표가 가리키는 입력칸 id (label 일 때만). 안 주면 Payload 가 넘겨 주는 칸 경로(path)로 만든다 — 여러 개 넣는 칸 안쪽은 줄마다 id 가 달라 이 방식을 쓴다 */
  htmlFor?: string;
  /** Payload 가 넘겨 주는 칸 경로 (예: sources.0.label) */
  path?: string;
  /** 여러 개 넣는 칸(array)은 제목(h3) 안에 들어가므로 span 으로 그린다 */
  as?: "label" | "span";
}) {
  const body = (
    <>
      {title}
      {required && <span className="required">*</span>}
      <small className="field-hint">{hint}</small>
    </>
  );
  const target = htmlFor ?? (path ? `field-${path.replace(/\./g, "__")}` : undefined);
  return as === "span" ? <span className="field-label">{body}</span> : <label className="field-label" htmlFor={target}>{body}</label>;
}
