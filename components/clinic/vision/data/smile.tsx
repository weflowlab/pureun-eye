import { Activity, Ban, BedDouble, ClipboardList, Contact, Droplets, Eye, Glasses, Hand, Pipette, ShieldCheck, Smile, Stethoscope, Timer, Waves } from "lucide-react";
import CorneaDiagram from "../procedure/CorneaDiagram";
import type { Procedure } from "../procedure/types";
import { VISION_TRUST } from "./trust";

const ICON = 24;

/** 스마일라식 (Smile 4 me) 원고 — 참고 구성: 강남케이안과 스마일라식 페이지. 수치는 일반적인 스마일 수술 기준이며 병원 확인 필요 */
export const SMILE: Procedure = {
  path: "/vision/smile",
  description: (
    <>
      각막 절편 없이 작은 절개로 <br className="pc_block" />
      진행하는 시력교정수술
    </>
  ),
  intro: {
    line1: "각막 절편 없이,",
    line2: "2mm로 끝내는 시력교정",
    desc: (
      <>
        펨토초 레이저(VisuMax)로 각막 속에 얇은 렌티큘을 만들고 2mm 안팎의 작은 절개로 꺼냅니다. <br className="mo_block" />
        각막 표면과 신경을 최대한 보존해 건조증과 외부 충격에 강한 시력교정수술입니다.
      </>
    ),
    image: "스마일라식 대표 이미지",
    imageFit: "contain",
    cta: { label: "스마일라식 상담 예약", href: "/contact/online" },
    stats: [
      { value: "2mm", label: "절개 크기" },
      { value: "약 10분", label: "양안 수술" },
      { value: "다음날", label: "일상 복귀" },
    ],
  },
  candidates: {
    title: "이런 분들이 *많이 찾습니다*",
    sub: (
      <>
        라식의 빠른 회복과 라섹의 안정성을 <br className="mo_block" />
        함께 원하는 분에게 먼저 권합니다.
      </>
    ),
    items: [
      {
        icon: <ShieldCheck size={ICON} aria-hidden />,
        title: "운동 · 야외 활동이 많은 분",
        desc: "각막 절편을 만들지 않아 외부 충격에 절편이 밀리거나 접힐 걱정이 없습니다. 운동선수, 수영·격투기를 즐기는 분, 군 입대 예정자가 많이 선택합니다.",
      },
      {
        icon: <Droplets size={ICON} aria-hidden />,
        title: "건조증이 걱정되는 분",
        desc: (
          <>
            절개가 작아 각막 신경을 덜 건드립니다.
            <br />
            수술 후 건조감이 상대적으로 적고 회복도 빠른 편입니다.
          </>
        ),
      },
      {
        icon: <Timer size={ICON} aria-hidden />,
        title: "회복 시간을 길게 낼 수 없는 분",
        desc: (
          <>
            대부분 수술 다음 날부터 세안과 출근이 가능합니다.
            <br />
            직장인·학생처럼 일정이 빠듯한 분에게 알맞습니다.
          </>
        ),
      },
      {
        icon: <Eye size={ICON} aria-hidden />,
        title: "중등도 ~ 고도 근시 · 난시",
        desc: (
          <>
            근시 -1 ~ -10D, 난시 5D 이내에서 교정합니다.
            <br />
            수술 전 정밀 검사에서 각막 두께가 충분해야 합니다.
          </>
        ),
      },
    ],
  },
  principle: {
    title: "*스마일라식*의 수술 원리",
    sub: "각막을 벗겨내지 않고 속에서만 교정합니다.",
    figures: [
      { image: "스마일라식 수술 원리 이미지", label: "각막 속 렌티큘 제거" },
      { node: <CorneaDiagram variant="smile" />, label: "각막 단면 모식도" },
    ],
    steps: [
      {
        title: "렌티큘 생성",
        desc: (
          <>
            펨토초 레이저가 각막 실질 안에
            <br />
            교정량만큼의 얇은 원반(렌티큘)을 약 25초 만에 만듭니다.
          </>
        ),
      },
      {
        title: "2mm 절개",
        desc: (
          <>
            각막 가장자리에 약 2mm의 작은 통로를 냅니다.
            <br />
            라식 절편(약 20mm)의 10분의 1 크기입니다.
          </>
        ),
      },
      { title: "렌티큘 제거", desc: <>통로로 렌티큘을 꺼내면 각막 곡률이 바뀌어 <br className="pc_block" />초점이 망막에 맞습니다. 봉합은 없습니다.</> },
    ],
  },
  compare: {
    title: "라식 · 라섹과 *무엇이 다른가요?*",
    head: ["구분", "스마일라식", "라식", "라섹"],
    highlight: 1,
    rows: [
      ["절개 방식", "2mm 미세절개", "20mm 각막 절편", "각막 상피 제거"],
      ["각막 신경 보존", "높음", "낮음", "중간"],
      ["외부 충격", "절편 없음 · 안정", "절편 밀림 가능", "안정"],
      ["시력 회복", "하루", "1~3일", "일상 복귀 3~7일 · 시력 안정 1~2개월"],
      ["통증", "거의 없음", "거의 없음", "2~3일 있음"],
      ["건조증", "적음", "상대적으로 많음", "중간"],
      ["교정 범위", "근시 · 난시", "근시 · 원시 · 난시", "근시 · 원시 · 난시"],
    ],
    note: "※ 각막 두께 · 도수 · 직업에 따라 적합한 수술이 다르며, 정밀 검사 후 의료진과 상의해 결정합니다.",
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
      { role: "수술 장비", name: "펨토초 레이저", model: "VisuMax" },
      { role: "검사 장비", name: "각막지형도 검사", model: "Orbscan" },
      { role: "검사 장비", name: "빛간섭단층촬영 (OCT)", model: "Zeiss OCT HD5000 Angioflex" },
    ],
  },
  process: {
    title: "검사부터 수술, *회복까지*",
    steps: [
      {
        title: "정밀검사",
        desc: (
          <>
            각막 지형도 · 두께 · 동공 크기 · 눈물 검사 등 33가지 검사를 합니다.
            <br />
            검사 전 소프트렌즈는 3일, 하드렌즈는 7일 착용을 중단합니다.
          </>
        ),
        time: "약 2시간",
      },
      { title: "상담 · 수술 결정", desc: "검사 수치를 함께 보며 스마일 · 라식 · 라섹 중 가장 안전한 방법을 정합니다.", time: "검사 당일" },
      { title: "수술", desc: "점안 마취 뒤 레이저 조사는 약 25초, 양안 10분 안팎에 끝납니다. 통증 없이 눌리는 느낌 정도입니다.", time: "약 10분" },
      { title: "수술 후 1일", desc: "시력과 각막 상태를 확인합니다. 다음 날부터 세안과 가벼운 업무가 가능합니다.", time: "다음날" },
      { title: "정기검진", desc: "다음날 · 1주 · 1개월 · 2개월 · 3개월 · 6개월 · 12개월 검진으로 시력 안정과 건조증을 관리합니다.", time: "12개월" },
    ],
  },
  aftercare: {
    title: "스마일라식 전후,\n*이것만은 지켜 주세요*",
    sub: "수술 결과는 수술 후 관리까지 포함해 완성됩니다.",
    image: "스마일라식 전후 관리 사진",
    imageTag: "수술 후 관리",
    imageCaption: "검진 · 시력 안정 확인",
    pre: [
      { icon: <Glasses size={18} aria-hidden />, text: "수술 전 소프트렌즈 3일, 하드렌즈 7일 착용 중단" },
      { icon: <Ban size={18} aria-hidden />, text: "수술 당일 눈 화장 · 향수 금지, 보호자 동반 권장" },
      { icon: <ClipboardList size={18} aria-hidden />, text: "자가면역질환 · 원추각막 병력은 반드시 알려 주세요" },
    ],
    post: [
      { icon: <Hand size={18} aria-hidden />, text: "수술 후 1주간 눈 비비지 않기, 세안은 다음날부터" },
      { icon: <Activity size={18} aria-hidden />, text: "가벼운 운동은 다음날부터 가능, 수영 · 격한 운동은 담당의 안내에 따라" },
      { icon: <Pipette size={18} aria-hidden />, text: "안약과 인공눈물은 처방대로 사용" },
    ],
    schedule: [
      { icon: <BedDouble size={22} aria-hidden />, when: "당일", text: "충분한 휴식" },
      { icon: <Stethoscope size={22} aria-hidden />, when: "1일", text: "검진 · 세안 가능\n가벼운 운동" },
      { icon: <Smile size={22} aria-hidden />, when: "2주", text: "검진 · 눈 화장 가능" },
      { icon: <Waves size={22} aria-hidden />, when: "1개월", text: "검진 · 수영\n격한 운동 가능" },
      { icon: <Contact size={22} aria-hidden />, when: "3~6개월", text: "검진\n시력 안정 확인" },
    ],
  },
  trust: VISION_TRUST,
  faq: [
    {
      q: "수술 중 아프지 않나요?",
      a: "점안 마취로 진행해 레이저가 조사되는 동안 눌리는 느낌과 흐릿함 정도만 느낍니다. 수술 후 몇 시간은 눈물이나 이물감이 있을 수 있지만 진통제가 필요한 경우는 드뭅니다.",
    },
    {
      q: "라식보다 시력이 늦게 나오나요?",
      a: "아닙니다. 수술 당일은 다소 뿌옇게 보일 수 있지만 대부분 다음 날 일상생활이 가능하고, 1~2주에 걸쳐 더 선명해집니다. 라식과 비슷하거나 빠르고, 라섹보다는 빠릅니다.",
    },
    {
      q: "각막이 얇아도 가능한가요?",
      a: "각막 두께만이 아니라 교정할 도수와 수술 후 남는 각막 두께를 함께 계산해 판단합니다. 남는 각막이 충분하지 않으면 스마일 대신 라섹 등 다른 방법을 권해 드립니다.",
    },
    {
      q: "노안이 오면 다시 안경을 써야 하나요?",
      a: "스마일라식은 근시 · 난시를 교정하는 수술이라 40대 중반 이후 찾아오는 노안은 별개로 진행됩니다. 노안이 오면 돋보기를 쓰거나 노안 · 백내장 교정 수술을 고려할 수 있습니다.",
    },
  ],
};
