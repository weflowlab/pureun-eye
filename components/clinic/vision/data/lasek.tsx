import { Activity, Ban, BedDouble, Contact, Droplets, Glasses, Layers, Moon, ScanEye, ShieldCheck, Sun, Waves } from "lucide-react";
import LasekDiagram from "../procedure/LasekDiagram";
import type { Procedure } from "../procedure/types";
import { VISION_TRUST } from "./trust";

const ICON = 24;

/** 네이버 예약 (전주푸른안과 플레이스 → 예약) */
const NAVER_BOOKING =
  "https://map.naver.com/p/search/%EC%A0%84%EC%A3%BC%ED%91%B8%EB%A5%B8%EC%95%88%EA%B3%BC/place/11385012?searchType=place&lng=127.1413133&lat=35.8429524&placePath=/booking?bookingRedirectUrl=https://m.booking.naver.com/booking/16/bizes/1769735?theme=place&entry=pll&lang=ko&service-target=map-pc&pcmap=1&area=pll&c=15.00,0,0,0,dh";

/** 라섹 원고 — 참고 구성: 강남케이안과 투데이라섹 페이지에 병원 수정 표시(2026-12-01)를 반영. 상피는 Brush 로 제거, 수술은 검사 후 별도 예약 */
export const LASEK: Procedure = {
  path: "/vision/lasek",
  description: (
    <>
      절편 없이 상피만 걷어내고 <br />
      각막 표면을 교정하는 시력교정수술
    </>
  ),
  intro: {
    line1: "최소 상피제거 수술로,",
    line2: "보수적이고 안전한 라섹",
    desc: (
      <>
        각막의 가장 앞쪽에 있는 상피만 분리한 후 <br className="mo_block" />
        레이저를 조사하여
        <br />
        근시 · 난시를 교정하는 수술 방법입니다.
      </>
    ),
    image: "라섹 대표 이미지",
    imageFit: "contain",
    cta: { label: "라섹 상담 예약", href: NAVER_BOOKING },
  },
  candidates: {
    title: "이런 분들이 *많이 찾습니다*",
    items: [
      { icon: <Layers size={ICON} aria-hidden />, title: "각막이 얇은 분", desc: <>절편을 만들지 않아 <br className="pc_block" />같은 도수에서 잔여 각막을 가장 많이 남깁니다.</> },
      {
        icon: <ShieldCheck size={ICON} aria-hidden />,
        title: "외상 위험이 큰 직업 · 취미",
        desc: "군인 · 경찰 · 운동선수처럼 눈에 충격을 받을 수 있다면 절편 없는 라섹이 안전합니다.",
      },
      {
        icon: <ScanEye size={ICON} aria-hidden />,
        title: "고도근시 · 불규칙 각막",
        desc: "절편 없이 각막 표면만 다듬는 방식이라 각막 모양이 불규칙한 경우에도 검사 결과에 따라 검토할 수 있습니다.",
      },
    ],
  },
  principle: {
    title: "*라섹*의 수술 원리",
    figures: [
      { image: "정상 눈의 단면 이미지", label: "정상 눈의 단면" },
      { node: <LasekDiagram />, label: "상피 제거 후 표면 교정" },
    ],
    steps: [
      { title: "Brush로 상피 제거", desc: "각막 가장 바깥 상피층(약 50µm)을 Brush로 제거합니다." },
      { title: "도수 교정", desc: "이어서 엑시머 레이저로 각막 실질을 깎아 곡률을 바꿉니다." },
      {
        title: "보호렌즈 착용",
        desc: (
          <>
            상피가 자라는 3~4일간 치료용 콘택트렌즈를 끼고,
            <br />
            각막 혼탁 예방을 위해 마이토마이신을 도포합니다.
          </>
        ),
      },
    ],
  },
  compare: {
    title: "Q Visu 라섹 · 일반라섹 · 라식, *무엇이 다른가요?*",
    head: ["구분", "Q Visu 라섹", "일반 라섹", "라식"],
    highlight: 1,
    rows: [
      ["상피 제거", "Brush", "알코올 · 브러시", "절편(보존)"],
      ["수술 시기", "검사 후 별도 예약", "검사 후 별도 예약", "검사 후 별도 예약"],
      ["통증", "2~3일", "2~3일", "거의 없음"],
      ["시력 회복", "일상 복귀 3~7일 · 시력 안정 1~2개월\n(고도근시 2~3개월)", "일상 복귀 3~7일 · 시력 안정 1~2개월 이상", "1~3일"],
      ["잔여 각막", "가장 많음", "많음", "절편만큼 적음"],
      ["각막 혼탁(haze)", "드묾, 예방 도포", "드묾, 예방 도포", "없음"],
    ],
    note: (
      <>
        ※ 표의 내용은 일반적인 기준이며, <br className="mo_block" />
        개인의 검사 결과에 따라 달라질 수 있습니다.
      </>
    ),
  },
  equipment: {
    title: "검사부터 수술까지, *장비*",
    sub: (
      <>
        검사 장비로 방법과 도수를 결정하고, <br className="mo_block" />
        레이저 장비로 교정합니다.
      </>
    ),
    items: [
      { role: "레이저 장비", name: "엑시머 레이저", model: "Allegretto EX500" },
      { role: "수술 장비", name: "펨토초 레이저", model: "VisuMax" },
      { role: "검사 장비", name: "초광각 안저촬영장비", model: "Optos Daytona" },
      { role: "강화 장비", name: "각막 교차결합 (라섹 Xtra)", model: "LightLink" },
    ],
  },
  process: {
    title: "검사부터 *시력 안정까지*",
    steps: [
      { title: "정밀검사", desc: "렌즈 착용을 중단한 뒤 내원해 각막지형도 · 두께 · 안저 등을 검사합니다.", time: "약 2시간" },
      { title: "상담 · 결정", desc: "결과에 따라 라섹 적합 여부와 예상 시력을 설명하고 수술 날짜를 정합니다.", time: "30분" },
      { title: "수술", desc: "점안 마취 뒤 레이저는 눈당 1분 안팎이며, 마친 뒤 보호렌즈를 착용합니다.", time: "약 15분" },
      { title: "상피 재생", desc: "3~4일 뒤 보호렌즈를 제거합니다. 통증과 눈부심은 점차 사라집니다.", time: "3~4일" },
      {
        title: "시력 안정",
        desc: "세안 · 출근 등 기본 일상 복귀는 3~7일, 선명한 목표 시력에 도달하는 최종 안정화는 1~2개월(고도근시 2~3개월)입니다.",
        time: "1~2개월",
      },
    ],
  },
  aftercare: {
    title: "라섹 전후,\n*이것만은 지켜 주세요*",
    sub: "수술 결과는 수술 후 관리까지 포함해 완성됩니다.",
    pre: [
      { icon: <Glasses size={18} aria-hidden />, text: "소프트렌즈 3일, 하드렌즈 7일 착용 중단" },
      { icon: <Ban size={18} aria-hidden />, text: "수술 당일 눈 화장 · 향수 금지" },
      { icon: <Moon size={18} aria-hidden />, text: "수술 후 3일은 휴식 권장 — 보호자 동반" },
    ],
    post: [
      { icon: <Sun size={18} aria-hidden />, text: "3~6개월간 자외선 차단(선글라스) 필수 — 각막 혼탁 예방" },
      { icon: <Droplets size={18} aria-hidden />, text: "처방 점안약(스테로이드) 용법을 임의로 바꾸지 않기" },
      { icon: <Waves size={18} aria-hidden />, text: "수술 후 1주간 세안 · 화장 주의, 1개월 후 수영" },
    ],
    schedule: [
      { icon: <BedDouble size={22} aria-hidden />, when: "당일", text: "충분한 휴식" },
      { icon: <Activity size={22} aria-hidden />, when: "3~4일", text: "보호렌즈 제거\n상피 재생" },
      { icon: <Droplets size={22} aria-hidden />, when: "1주", text: "세안 · 화장 주의" },
      { icon: <Waves size={22} aria-hidden />, when: "1개월", text: "수영 가능" },
      { icon: <Contact size={22} aria-hidden />, when: "3~6개월", text: "자외선 차단\n시력 안정 확인" },
    ],
  },
  trust: VISION_TRUST,
  faq: [
    {
      q: "라섹은 많이 아프다는데요?",
      a: "상피가 재생되는 2~3일간 이물감 · 눈물 · 눈부심이 있습니다. 진통제와 보호렌즈로 대부분 조절되며, 상피가 덮이면 빠르게 편해집니다.",
    },
    {
      q: "근시 퇴행이 생기나요?",
      a: "고도근시일수록 도수가 일부 되돌아올 수 있어 마이토마이신 도포와 스테로이드 점안으로 예방하며, 필요 시 눈 상태에 따라 추가 교정이 가능합니다.",
    },
  ],
};
