import { Ban, Cigarette, CircleAlert, Footprints, HeartPulse, Salad, ScanEye, Sun } from "lucide-react";
import type { Disease } from "../types";

// 생활 습관 아이콘 (lucide)
const ICON = { size: 28, strokeWidth: 1.6 };

/** 금연: 금지 표시(원 + 사선) 안에 담배 — lucide CigaretteOff는 오른쪽이 잘린 듯 보여 직접 합침 */
const NoSmoking = () => (
  <span style={{ position: "relative", display: "inline-flex", width: 30, height: 30 }}>
    <Cigarette size={18} strokeWidth={1.7} style={{ position: "absolute", top: 6, left: 6 }} />
    <Ban size={30} strokeWidth={1.6} />
  </span>
);

// 황반변성 (의료 내용은 병원 검토 필요)
export const macular: Disease = {
  path: "/retina/macular",
  clinic: "retina",
  description: "중심 시력을 담당하는 황반의 질환",
  intro: {
    line1: "가운데가 흐리고\n선이 휘어 보인다면",
    line2: "황반을 확인하세요",
    paragraphs: [
      <>
        황반은 글자를 읽고 얼굴을 알아보는 <br className="mo_block" />
        중심 시력을 담당합니다.
      </>,
      <>
        황반변성은 나이가 들며 생기는 대표적인 실명 원인 질환으로,{" "}
        <br className="pc_block" />
        일찍 발견해 치료를 시작할수록 시력을 <br className="mo_block" />
        지키는 데 유리합니다.
      </>,
    ],
    images: ["정상 시야", "황반변성 시야"],
  },
  definition: {
    title: "*황반변성*은 무엇일까요?",
    body: (
      <>
        망막 중심부인 황반에 노폐물이 쌓이거나 <br className="mo_block" />
        비정상 혈관이 자라 시세포가 손상되는 질환입니다.{" "}
        <br className="pc_block" />
        <br className="mo_block" />
        크게 건성과 습성으로 나눕니다.
      </>
    ),
    figures: [
      {
        label: "정상 황반",
        title: "정상 황반",
        desc: "중심 시력이 또렷합니다.",
      },
      {
        label: "건성 황반변성",
        title: "건성",
        desc: "황반에 노폐물(드루젠)이 쌓이며\n천천히 진행합니다.",
      },
      {
        label: "습성 황반변성",
        title: "습성",
        desc: "비정상 혈관에서 출혈·누출이 생겨\n빠르게 나빠집니다.",
      },
    ],
  },
  symptoms: {
    title: "*이런 증상*이 나타납니다",
    sub: "한쪽 눈에만 생기면 다른 눈이 가려 주어\n늦게 알아차리기 쉽습니다.",
    items: [
      { title: "변형시", desc: "곧은 선이 물결처럼 휘어 보여요." },
      { title: "중심 시야 흐림", desc: "보려는 곳 가운데가 뿌옇게 보여요." },
      { title: "중심 암점", desc: "가운데가 까맣게 비어 보여요." },
      {
        title: "색 · 대비 감소",
        desc: "색이 바래 보이고 어두운 곳에서 더 안 보여요.",
      },
    ],
  },
  diagnosis: {
    title: "황반변성은 *어떻게 진단하나요?*",
    steps: [
      {
        title: "시력 · 암슬러 격자 검사",
        desc: "중심 시야의 변형을 확인합니다.",
      },
      { title: "산동 안저검사", desc: "드루젠·출혈 등 황반 상태를 살핍니다." },
      {
        title: "OCT · OCT 혈관조영",
        desc: "황반 단면과 신생혈관을\n조영제 없이 확인합니다.",
      },
      {
        title: "형광 · ICG 혈관조영",
        desc: "필요하면 신생혈관의 위치와 활동성을 자세히 봅니다.",
      },
    ],
  },
  treatment: {
    title: "황반변성은 *어떻게 치료하나요?*",
    sub: "건성은 진행을 늦추는 관리가,\n습성은 신생혈관을 억제하는 치료가 중심입니다.",
    items: [
      {
        title: "건성 황반변성",
        desc: <>아직 완치 방법은 없어 정기 검진으로 경과를 지켜봅니다. <br className="pc_block" />일부 환자에게는 항산화 영양제 복용이 진행을 늦추는 데 도움이 됩니다.</>,
        image: "건성 황반변성 관리",
      },
      {
        title: "습성 황반변성",
        desc: <>항혈관내피성장인자(anti-VEGF) 안구 내 주사가 표준 치료입니다. <br className="pc_block" />처음에는 매달, 이후 상태에 따라 간격을 조절하며 반복합니다.</>,
        image: "습성 황반변성 주사 치료",
      },
    ],
  },
  compare: {
    title: "건성과 습성, *무엇이 다를까요?*",
    head: ["구분", "건성 황반변성", "습성 황반변성"],
    rows: [
      ["빈도", "전체의 약 90%", "약 10%"],
      ["진행 속도", "수년에 걸쳐 천천히", "수주~수개월 사이 빠르게"],
      ["주요 변화", "드루젠 · 위축", "신생혈관 · 출혈 · 부종"],
      ["시력 손상", "대체로 서서히, 경미", "갑자기 심하게 떨어질 수 있음"],
      ["치료", "정기 관찰 · 영양 관리", "안구 내 주사 · 레이저"],
    ],
  },
  extras: [
    {
      title: "암슬러 격자로 *자가 진단*해 보세요",
      image: "암슬러 격자",
      body: (
        <>
          <ol>
            <li>
              평소 쓰는 돋보기·안경을 쓰고 <br className="mo_block" />
              30cm 거리에서 봅니다.
            </li>
            <li>한쪽 눈을 가리고 가운데 점을 바라봅니다.</li>
            <li>
              선이 휘거나 끊기거나, <br className="mo_block" />
              비어 보이는 칸이 있는지 확인합니다.
            </li>
            <li>반대쪽 눈도 같은 방법으로 확인합니다.</li>
          </ol>
          <p>
            <CircleAlert size={22} strokeWidth={2} aria-hidden />
            이상이 보이면 바로 검사를 받으세요.
          </p>
        </>
      ),
    },
    {
      title: "황반을 지키는 *생활 습관*",
      items: [
        { icon: <NoSmoking />, title: "금연", desc: "흡연은 황반변성의 가장 큰 위험 요인입니다." },
        { icon: <Sun {...ICON} />, title: "자외선 차단", desc: "외출 시 선글라스와 모자를 써 주세요." },
        { icon: <Salad {...ICON} />, title: "녹황색 채소 · 생선", desc: "루테인·오메가-3가 풍부한 음식을 챙겨 드세요." },
        { icon: <HeartPulse {...ICON} />, title: "혈압 · 콜레스테롤 관리", desc: "혈관 건강이 황반 건강으로 이어집니다." },
        { icon: <Footprints {...ICON} />, title: "규칙적인 운동", desc: "적당한 유산소 운동이 도움이 됩니다." },
        { icon: <ScanEye {...ICON} />, title: "50세 이후 정기 검진", desc: "증상이 없어도 1년에 한 번 확인하세요." },
      ],
    },
  ],
  faq: [
    {
      q: "*초기 증상*은 무엇인가요?",
      a: "선이 휘어 보이거나 글자 가운데가 흐리게 보이는 것이 대표적입니다. 한쪽 눈씩 가리고 확인해 보세요.",
    },
    {
      q: "*건성*이 *습성*으로 바뀔 수 있나요?",
      a: "네. 건성 황반변성의 일부는 습성으로 진행합니다. 그래서 건성이라도 정기 검진이 필요합니다.",
    },
    {
      q: "*주사*는 몇 번 맞아야 하나요?",
      a: "보통 처음 3개월은 매달 맞고, 이후 OCT 결과에 따라 간격을 늘리거나 줄이며 꾸준히 이어 갑니다.",
    },
    {
      q: "*완치*가 되나요?",
      a: "완치보다는 진행을 막고 남은 시력을 지키는 것이 목표입니다. 일찍 치료를 시작할수록 결과가 좋습니다.",
    },
  ],
};
