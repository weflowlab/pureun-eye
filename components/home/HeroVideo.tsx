"use client";

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import { Volume2, VolumeX } from "lucide-react";
import { SITE } from "@/lib/site";
import { useMounted } from "@/components/blog/ui/useMounted";
import styles from "./HeroVideo.module.css";

/**
 * 메인 히어로 배경 영상: 유튜브 임베드를 무음·자동재생으로 깔고, 칸을 꽉 채우도록(cover) 16:9 로 키운다.
 * - 영상 파일을 직접 올리지 않아 Vercel 전송량을 쓰지 않는다. 영상·반복 구간은 lib/site.ts 의 heroYoutubeId · heroLoop 로 바꾼다.
 * - 재생이 실제로 시작되기 전까지는 포스터(의료진 단체사진)가 보인다. 네이버 앱처럼 자동재생이 막힌 환경에서는 포스터가 그대로 남는다.
 * - 반복은 플레이어 두 개를 번갈아 쓴다(더블 버퍼). 유튜브의 loop/playlist 옵션은 이전·일시정지·다음 버튼이 뜨고,
 *   한 플레이어를 되감으면 가운데에 일시정지·재생 아이콘이 깜빡인다. 그래서 대기 플레이어를 시작 지점에 멈춰 두었다가
 *   재생 중인 쪽이 반복 끝 지점에 가까워지면 대기 쪽을 틀고, 재생이 확인되면 서로 겹쳐서 교체(크로스페이드)한다.
 *   아이콘 깜빡임은 모두 보이지 않는 쪽에서 일어난다.
 * - 플레이어 상태는 enablejsapi + "listening" 메시지로 받는다(infoDelivery: playerState · currentTime · duration).
 * - 유튜브 제목 띠·로고는 iframe 을 위아래로 늘려 보이는 영역 밖에 두는 식으로 숨긴다 (HeroVideo.module.css).
 *   보이는 쪽 플레이어는 클릭이 통한다(영상 영역을 누르면 멈춤·재생). 유튜브로 이동하는 요소는 보이는 영역 밖이라 튀지 않는다.
 * - 동작 줄이기(prefers-reduced-motion) 설정이면 영상을 싣지 않는다.
 */
const POSTER = "/images/photo/team-sofa.webp";
const PRELOAD_BEFORE_END = 6; // 초. 반복 끝 지점 이만큼 전에 대기 플레이어를 튼다 (재생 시작 ~0.5초 + 아이콘 4초 + 페이드 0.8초 를 덮는 여유)
// 재생이 시작될 때 유튜브가 가운데에 띄우는 일시정지 아이콘(우리 명령과 무관하게 자동재생 시작 때도 뜬다)이 사라질 때까지 기다리는 시간.
// 재 보니(2026-12-01) 플레이어 하나만 있을 땐 "재생 중" 알림 뒤 약 2.4초, 둘이 같이 뜰 땐 3~4초까지 남아 있다.
// 반복 교체는 숨겨진 채 미리 틀어 두니 넉넉히 기다리고, 첫 표시는 아이콘이 눌리는 버튼으로 동작하므로 기다리지 않고 바로 보여 준다 (포스터를 오래 띄우지 않기 위해)
const BEZEL_MS = 4000;
const FIRST_SHOW_MS = 300; // 첫 프레임이 그려질 시간만
const SWAP_MS = 800; // 크로스페이드 길이 (css transition 과 맞춤)

type YtMessage = {
  event?: string;
  info?: { playerState?: number; currentTime?: number; duration?: number };
};
type Player = { time: number; state: number; primed: boolean };

// 유튜브 플레이어에 명령 (enablejsapi=1). 예: playVideo · pauseVideo · seekTo · mute · unMute
const postCommand = (el: HTMLIFrameElement | null | undefined, func: string, args: unknown[] = []) =>
  el?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");

export default function HeroVideo() {
  const id = SITE.heroYoutubeId;
  const { start, end } = SITE.heroLoop;
  // iframe 은 클라이언트에서만, 동작 줄이기 설정이 아닐 때만 싣는다 (서버 프리렌더에는 포스터만)
  const mounted = useMounted();
  const load = mounted && !!id && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // top: 맨 위에 보이는 플레이어(-1 이면 아직 재생 전 → 포스터), under: 교체 중 그 아래에 남겨 둔 이전 플레이어.
  // 들어오는 쪽만 위에서 서서히 나타나고 나가는 쪽은 페이드가 끝날 때까지 그대로 두어, 교체 중에 뒤의 포스터가 비치지 않게 한다
  const [layers, setLayers] = useState({ top: -1, under: -1 });
  const frames = useRef<[HTMLIFrameElement | null, HTMLIFrameElement | null]>([null, null]);
  // 소리: 처음엔 꺼짐(자동재생 조건). 버튼으로 켜면 보이는 플레이어에 적용하고, 반복 교체로 들어오는 플레이어도 같은 상태로 튼다
  const [muted, setMuted] = useState(true);
  const mutedRef = useRef(true);
  const toggleSound = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    const el = layers.top >= 0 ? frames.current[layers.top] : null;
    postCommand(el, next ? "mute" : "unMute");
    if (!next) postCommand(el, "setVolume", [100]);
  };

  // 유튜브 플레이어·썸네일 서버에 미리 연결해 첫 재생까지 걸리는 시간을 줄인다 (영상 데이터 서버 googlevideo 는 호스트가 매번 달라 미리 연결할 수 없다)
  if (load) {
    preconnect("https://www.youtube-nocookie.com");
    preconnect("https://i.ytimg.com");
    preconnect("https://www.google.com");
  }

  useEffect(() => {
    if (!load) return;
    const players: [Player, Player] = [
      { time: 0, state: -1, primed: false },
      { time: 0, state: -1, primed: false },
    ];
    // iframe 은 그때그때 ref 에서 읽는다 (두 번째 플레이어는 첫 번째가 재생된 뒤에야 만들어진다)
    const command = (i: number, func: string, args: unknown[] = []) => postCommand(frames.current[i], func, args);
    let shown = -1; // 지금 보이는 플레이어 (state 와 같은 값, 핸들러 안에서 바로 읽으려고 따로 둠)
    let claimed = false; // 첫 번째로 보일 플레이어가 정해졌는지
    let swapping = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));

    // 대기 플레이어가 재생을 시작하면(아이콘이 사라진 뒤) 보이는 쪽을 바꾸고, 이전 플레이어는 시작 지점에 멈춰 둔다
    const swapTo = (next: number) => {
      const prev = shown;
      shown = next;
      setLayers({ top: next, under: prev });
      later(() => {
        if (prev >= 0) {
          // 되감은 뒤 멈춘다 (끝까지 가 버린 뒤 되감으면 재생이 다시 시작되므로 순서를 이렇게)
          command(prev, "seekTo", [start, true]);
          command(prev, "pauseVideo");
        }
        setLayers({ top: next, under: -1 });
        swapping = false;
      }, SWAP_MS + 200);
    };

    const onMessage = (e: MessageEvent) => {
      const i = frames.current.findIndex((f) => f?.contentWindow === e.source);
      if (i < 0 || typeof e.data !== "string") return;
      let msg: YtMessage;
      try {
        msg = JSON.parse(e.data) as YtMessage;
      } catch {
        return;
      }
      if (msg.event !== "infoDelivery" || !msg.info) return;
      const p = players[i];
      const { playerState, currentTime } = msg.info;
      if (typeof currentTime === "number") p.time = currentTime;
      if (typeof playerState === "number") p.state = playerState;
      const other = players[1 - i];

      // 처음 재생되는 플레이어가 화면에 나온다. 다른 쪽은 재생되자마자 시작 지점에 멈춰 대기.
      // (첫 플레이어를 보여 주기까지 기다리는 사이에 두 번째가 재생을 알려 올 수 있으므로, 첫 자리는 바로 찜해 둔다 — 안 그러면 둘 다 "첫 플레이어"가 되어 보이는 쪽이 멈춤 아이콘과 함께 교체된다)
      if (p.state === 1 && !p.primed) {
        p.primed = true;
        if (!claimed) {
          claimed = true;
          swapping = true;
          later(() => swapTo(i), FIRST_SHOW_MS);
        } else {
          command(i, "pauseVideo");
          command(i, "seekTo", [start, true]);
        }
        return;
      }
      if (i !== shown || swapping) return;

      // 보이는 쪽이 반복 끝에 가까워지면(또는 끝나 버리면) 대기 쪽을 튼다. 대기 쪽이 재생되면 교체
      if (p.time >= end - PRELOAD_BEFORE_END || p.state === 0) {
        swapping = true;
        command(1 - i, "seekTo", [start, true]);
        // 들어오는 플레이어의 소리 상태를 지금 상태와 맞춘다
        command(1 - i, mutedRef.current ? "mute" : "unMute");
        if (!mutedRef.current) command(1 - i, "setVolume", [100]);
        command(1 - i, "playVideo");
        const waitPlaying = () => {
          if (other.state === 1 && other.time < end - PRELOAD_BEFORE_END) later(() => swapTo(1 - i), BEZEL_MS);
          else later(waitPlaying, 100);
        };
        waitPlaying();
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      timers.forEach(clearTimeout);
    };
  }, [load, start, end]);

  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    playsinline: "1",
    rel: "0",
    iv_load_policy: "3",
    disablekb: "1",
    fs: "0",
    enablejsapi: "1",
    start: String(Math.floor(start)),
    origin: typeof window !== "undefined" ? window.location.origin : "",
  });
  const src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;

  return (
    <>
      {/* 소리 켜기/끄기 — 영상이 보일 때만. 플레이어(z 2) 위에 놓는다 */}
      {layers.top >= 0 && (
        <button type="button" className={styles.sound} onClick={toggleSound} aria-label={muted ? "소리 켜기" : "소리 끄기"} aria-pressed={!muted}>
          {muted ? <VolumeX size={20} strokeWidth={2} aria-hidden /> : <Volume2 size={20} strokeWidth={2} aria-hidden />}
        </button>
      )}
      <div className={styles.wrap} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- srcset 직접 지정 (이미지 최적화 꺼짐) */}
        <img
          src={POSTER}
          srcSet={`${POSTER.replace(/\.webp$/, "-800.webp")} 800w, ${POSTER} 1600w`}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          decoding="async"
          className={styles.poster}
        />
        {/* 두 번째(반복용) 플레이어는 첫 번째가 화면에 나온 뒤에 만든다 — 동시에 뜨면 대역폭을 나눠 써서 첫 재생이 늦어진다 */}
        {load &&
          (layers.top >= 0 ? [0, 1] : [0]).map((i) => (
            <iframe
              key={i}
              ref={(el) => {
                frames.current[i] = el;
              }}
              src={src}
              title={i === 0 ? "푸른안과 소개 영상" : "푸른안과 소개 영상 (반복용 대기)"}
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              className={`${styles.video} ${layers.top === i ? `${styles.videoOn} ${styles.videoTop}` : layers.under === i ? styles.videoUnder : ""}`}
              onLoad={(e) => {
                // 플레이어 상태 알림 구독 (enablejsapi=1) — 이후 infoDelivery 로 재생 상태·현재 시각이 온다
                e.currentTarget.contentWindow?.postMessage(
                  JSON.stringify({
                    event: "listening",
                    id: i + 1,
                    channel: "widget",
                  }),
                  "*",
                );
              }}
            />
          ))}
      </div>
    </>
  );
}
