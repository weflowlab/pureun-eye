import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { CalendarCheck, Clock3 } from "lucide-react";
import Placeholder from "@/components/common/Placeholder";
import DiseaseFaq from "@/components/clinic/disease/DiseaseFaq";
import SubLayout from "@/components/sub/SubLayout";
import { EQUIPMENTS } from "@/lib/equipment";
import type { Procedure } from "./types";
import ds from "@/components/clinic/disease/disease.module.css";
import pr from "./procedure.module.css";

/** "*강조*" 표기를 strong 으로 */
function rich(text: string) {
  return text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));
}

/** "\n" 을 줄바꿈으로 (표 칸 등) */
function lines(text: string) {
  return text.split("\n").map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {l}
    </Fragment>
  ));
}

/** 섹션 머리: 질환 페이지와 같은 가운데 두 톤 제목 */
function Head({ title, sub, light }: { title: string; sub?: ReactNode; light?: boolean }) {
  return (
    <div className={`${ds.head} ${light ? ds.light : ""}`} suppressHydrationWarning data-aos="fade-up">
      {/* 제목의 "\n" 은 폰에서만 줄바꿈 (mo_block 은 앞에 띄어쓰기가 있어야 PC 에서 붙어 보이지 않는다) */}
      <h3 className={ds.title}>
        {title.split("\n").map((part, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                {" "}
                <br className="mo_block" />
              </>
            )}
            {rich(part)}
          </Fragment>
        ))}
      </h3>
      {sub && <p className={ds.sub}>{sub}</p>}
    </div>
  );
}

/** 시력교정 수술 페이지 공통 틀 (스마일라식 · 라섹). 원고는 data/*.tsx. 공통 모양은 질환 페이지 CSS(disease.module.css)를 그대로 쓴다 */
export default function ProcedurePage({ d }: { d: Procedure }) {
  const external = /^https?:/.test(d.intro.cta.href);
  return (
    <SubLayout path={d.path} description={d.description}>
      {/* 소개: 왼쪽 글(두 줄 제목 · 문단 · 상담 버튼 · 수치) | 오른쪽 사진 */}
      <section className={ds.intro}>
        <div className={pr.heroGrid}>
          <div suppressHydrationWarning data-aos="fade-up">
            <p className={ds.brand}>Pureun Eye Clinic</p>
            <h2 className={ds.introTitle}>
              <span>{d.intro.line1}</span>
              <strong>{d.intro.line2}</strong>
            </h2>
            <div className={`${ds.introBody} ${pr.heroBody}`}>
              <p>{d.intro.desc}</p>
              <div className={pr.btns}>
                {external ? (
                  <a href={d.intro.cta.href} target="_blank" rel="noopener noreferrer" className={ds.ctaBtn}>
                    <CalendarCheck size={18} aria-hidden /> {d.intro.cta.label}
                  </a>
                ) : (
                  <Link href={d.intro.cta.href} className={ds.ctaBtn}>
                    <CalendarCheck size={18} aria-hidden /> {d.intro.cta.label}
                  </Link>
                )}
              </div>
              {d.intro.stats && (
                <ul className={pr.stats}>
                  {d.intro.stats.map((s) => (
                    <li key={s.label}>
                      <p className={pr.statValue}>{s.value}</p>
                      <p className={pr.statLabel}>{s.label}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className={`${pr.heroImg} ${d.intro.imageFit === "contain" ? pr.contain : ""}`} suppressHydrationWarning data-aos="fade-up" data-aos-delay="100">
            <Placeholder label={d.intro.image} aspectRatio="4 / 3" />
          </div>
        </div>
      </section>

      {/* 수술대상: 아이콘 카드 (제목이 한 줄에 들어가도록 PC 에서는 4개면 2열) */}
      <section className={ds.block}>
        <div className={ds.inner}>
          <Head title={d.candidates.title} sub={d.candidates.sub} />
          <ul className={`${ds.tiles} ${pr.tiles} ${d.candidates.items.length === 4 ? pr.tiles4 : ""}`}>
            {d.candidates.items.map((c, i) => (
              <li key={c.title} suppressHydrationWarning data-aos="fade-up" data-aos-delay={(i % 4) * 80}>
                <span className={ds.tileIcon}>{c.icon}</span>
                <p className={ds.itemTitle}>{c.title}</p>
                <p className={ds.itemDesc}>{c.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 수술원리: 같은 높이의 그림 두 개(알약 라벨) + 번호 단계 카드 */}
      <section id="principle" className={`${ds.block} ${ds.sky}`}>
        <div className={ds.inner}>
          <Head title={d.principle.title} sub={d.principle.sub} />
          <div className={`${ds.figures} ${ds.n2}`}>
            {d.principle.figures.map((f, i) => (
              <figure key={f.label} suppressHydrationWarning data-aos="fade-up" data-aos-delay={i * 80}>
                <div className={`${ds.figImg} ${pr.figBox}`}>
                  {f.node ? <div className={pr.figDiagram}>{f.node}</div> : f.image && <Placeholder label={f.image} stock={false} />}
                </div>
                <span className={ds.pill}>{f.label}</span>
              </figure>
            ))}
          </div>
          <ol className={`${ds.causes} ${pr.steps}`} style={{ "--n": d.principle.steps.length } as CSSProperties}>
            {d.principle.steps.map((s, i) => (
              <li key={s.title} suppressHydrationWarning data-aos="fade-up" data-aos-delay={i * 60}>
                <span className={ds.causeNo}>{String(i + 1).padStart(2, "0")}</span>
                <p className={ds.itemTitle}>{s.title}</p>
                <p className={ds.itemDesc}>{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 비교표: 질환 페이지와 같은 둥근 블록 격자 */}
      <section className={ds.block}>
        <div className={ds.inner}>
          <Head title={d.compare.title} sub={d.compare.sub} />
          <p className={ds.swipeHint} aria-hidden="true">
            ← 옆으로 밀어서 보세요 →
          </p>
          <div className={ds.tableWrap} suppressHydrationWarning data-aos="fade-up">
            <div className={ds.grid} style={{ "--cols": d.compare.head.length - 1 } as CSSProperties} role="table">
              <div role="row" className={ds.row}>
                <span role="columnheader" className={ds.corner}>
                  {d.compare.head[0]}
                </span>
                {d.compare.head.slice(1).map((h, c) => (
                  <span key={h} role="columnheader" className={`${ds.colHead} ${c + 1 === d.compare.highlight ? ds.hlCol : ""}`}>
                    {h}
                  </span>
                ))}
              </div>
              {d.compare.rows.map((r) => (
                <div key={r[0]} role="row" className={ds.row}>
                  <span role="rowheader" className={ds.rowHead}>
                    {r[0]}
                  </span>
                  {r.slice(1).map((cell, c) => (
                    <span key={c} role="cell" className={`${ds.cell} ${c + 1 === d.compare.highlight ? ds.hlCol : ""}`}>
                      {lines(cell)}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          {d.compare.note && <p className={ds.note}>{d.compare.note}</p>}
        </div>
      </section>

      {/* 장비: 사진 카드 */}
      <section className={`${ds.block} ${ds.sky}`}>
        <div className={ds.inner}>
          <Head title={d.equipment.title} sub={d.equipment.sub} />
          <div className={`${ds.cards} ${d.equipment.items.length === 2 ? ds.two : ""} ${d.equipment.items.length === 4 ? pr.cards4 : ""}`}>
            {d.equipment.items.map((e, i) => {
              const eq = EQUIPMENTS.find((x) => x.model === e.model);
              return (
                <div key={e.model} className={ds.card} suppressHydrationWarning data-aos="fade-up" data-aos-delay={i * 80}>
                  <div className={pr.equipImg}>
                    {eq?.image ? <Image src={eq.image} alt={`${e.model} ${e.name}`} fill sizes="(max-width: 1210px) 50vw, 25vw" /> : <Placeholder label={e.model} stock={false} />}
                  </div>
                  <div className={ds.cardBody}>
                    <p className={pr.equipRole}>{e.role}</p>
                    <p className={ds.itemTitle}>{e.name}</p>
                    <p className={ds.itemDesc}>
                      {eq?.maker ? `${eq.maker.replace(/\s*\(.*\)$/, "")} ` : ""}
                      {e.model}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 프로세스: 세로 단계 목록 (번호 원 + 선, 제목 옆에 소요 시간) */}
      <section className={ds.block}>
        <div className={ds.inner}>
          <Head title={d.process.title} sub={d.process.sub} />
          <ol className={pr.flow}>
            {d.process.steps.map((s, i) => (
              <li key={s.title} className={pr.flowItem} suppressHydrationWarning data-aos="fade-up" data-aos-delay={i * 60}>
                <span className={pr.flowNo}>{i + 1}</span>
                <div className={pr.flowBody}>
                  <div className={pr.flowHead}>
                    <p className={ds.itemTitle}>{s.title}</p>
                    <span className={pr.flowTime}>
                      <Clock3 size={13} aria-hidden />
                      {s.time}
                    </span>
                  </div>
                  <p className={ds.itemDesc}>{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 주의사항 · 사후관리: (사진이 있으면 위에 넓게) → 수술 전 · 후 카드 나란히 → 관리 일정 */}
      <section className={`${ds.block} ${ds.causeBg}`}>
        <div className={ds.inner}>
          <Head title={d.aftercare.title} sub={d.aftercare.sub} />
          {d.aftercare.image && (
            <div className={pr.careBanner} suppressHydrationWarning data-aos="fade-up">
              <Placeholder label={d.aftercare.image} aspectRatio="21 / 8" />
              <div className={pr.careImgText}>
                <p className={pr.careImgTag}>{d.aftercare.imageTag}</p>
                <p className={pr.careImgCaption}>{d.aftercare.imageCaption}</p>
              </div>
            </div>
          )}
          <div className={pr.careWide}>
            {(
              [
                ["수술 전 주의사항", d.aftercare.pre],
                ["수술 후 관리", d.aftercare.post],
              ] as [string, Procedure["aftercare"]["pre"]][]
            ).map(([head, items], gi) => (
              <div key={head} className={pr.careGroup} suppressHydrationWarning data-aos="fade-up" data-aos-delay={gi * 80}>
                <p className={pr.careHead}>{head}</p>
                <ul className={pr.careItems}>
                  {items.map((it) => (
                    <li key={it.text}>
                      <span className={pr.careIcon}>{it.icon}</span>
                      {it.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {d.aftercare.schedule && (
            <div className={pr.schedule}>
              <p className={pr.scheduleTitle}>관리 일정</p>
              <ol className={pr.scheduleList}>
                {d.aftercare.schedule.map((s, i) => (
                  <li key={s.when} suppressHydrationWarning data-aos="fade-up" data-aos-delay={i * 60}>
                    <span className={pr.schIcon}>{s.icon}</span>
                    <p className={pr.schWhen}>{s.when}</p>
                    <p className={pr.schText}>{lines(s.text)}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {/* 신뢰 포인트: 남색 띠 (질환 페이지와 동일) */}
      <section className={ds.trust}>
        <div className={ds.inner}>
          <Head title={d.trust.title} light />
          <ul className={ds.trustList}>
            {d.trust.items.map((t, i) => (
              <li key={t.title} suppressHydrationWarning data-aos="fade-up" data-aos-delay={i * 80}>
                <p className={ds.trustNum}>
                  {t.num}
                  {t.unit && <small>{t.unit}</small>}
                </p>
                <p className={ds.trustItemTitle}>{t.title}</p>
                <p className={ds.trustDesc}>{t.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 자주 묻는 질문 */}
      <section className={ds.block}>
        <div className={ds.inner}>
          <DiseaseFaq items={d.faq} />
        </div>
      </section>
    </SubLayout>
  );
}
