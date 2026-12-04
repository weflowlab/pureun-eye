// 처음 넣을 자주묻는질문 (DB 로 옮기기 전 components/clinic/community/FaqPage.tsx 에 적혀 있던 내용, 2026-12-04).
// 운영: migrations 의 공지사항·자주묻는질문 마이그레이션, 개발: /api/dev-seed?only=community 가 한 번 넣는다. 그 뒤로는 관리자에서 고친다.
import { HOURS, SITE } from "./site";
import type { FaqGroup } from "./faqGroups";

export type FaqSeed = { group: FaqGroup; question: string; answer: string; linkLabel?: string; linkHref?: string };

export const FAQ_SEED: FaqSeed[] = [
  {
    group: "진료 · 예약",
    question: "진료시간이 어떻게 되나요?",
    answer: `${HOURS.weekday.label} ${HOURS.weekday.time}, ${HOURS.saturday.label} ${HOURS.saturday.time}입니다.`,
    linkLabel: "오시는 길 · 진료시간",
    linkHref: "/about/location",
  },
  {
    group: "진료 · 예약",
    question: "전화로 접수할 수 있나요?",
    answer: "전화 접수는 받지 않습니다. 대기자가 많을 경우 접수가 조기 마감될 수 있으니 여유 있게 내원해 주세요.",
  },
  {
    group: "진료 · 예약",
    question: "원하는 원장님께 진료받을 수 있나요?",
    answer: "의료진소개에서 원장님별 진료 요일과 시간을 확인하실 수 있습니다. 일부 원장님은 예약 진료만 가능합니다.",
    linkLabel: "의료진소개",
    linkHref: "/about/doctors",
  },
  { group: "진료 · 예약", question: "주차할 수 있나요?", answer: "병원 건물 뒤편에 대형 주차장이 있습니다.", linkLabel: "오시는 길", linkHref: "/about/location" },
  {
    group: "진료 · 예약",
    question: "상담은 어떻게 신청하나요?",
    answer: `온라인 상담, 카카오톡 상담, 전화(대표 ${SITE.tel} / 라식상담 ${SITE.lasikTel})로 문의하실 수 있습니다.`,
    linkLabel: "온라인 상담",
    linkHref: "/contact/online",
  },
  {
    group: "시력교정",
    question: "수술 전 검사는 어떤 것을 하나요?",
    answer: "시력·굴절, 각막, 안구 구조, 망막·시신경 등 33가지 검사를 진행합니다. 망막 검사는 망막클리닉 보임에서 함께 확인합니다.",
    linkLabel: "스마일라식",
    linkHref: "/vision/smile",
  },
  {
    group: "시력교정",
    question: "라식 · 라섹 · 스마일 중 어떤 수술이 맞나요?",
    answer: "각막 두께, 시력, 생활 환경에 따라 적합한 수술이 다릅니다. 검사 결과를 바탕으로 의료진과 상의해 결정합니다.",
    linkLabel: "스마일라식 · 라섹 비교",
    linkHref: "/vision/smile",
  },
  { group: "시력교정", question: "검사 당일 수술도 가능한가요?", answer: "안전을 위해 검사와 수술은 같은 날 진행하지 않습니다.", linkLabel: "라섹", linkHref: "/vision/lasek" },
  {
    group: "백내장",
    question: "백내장은 언제 수술해야 하나요?",
    answer: "초기에는 경과를 관찰하기도 하지만, 시력이 떨어져 일상생활이 불편해지면 수술 치료를 권합니다.",
    linkLabel: "백내장",
    linkHref: "/cataract/about",
  },
  {
    group: "백내장",
    question: "다초점 인공수정체는 누구나 할 수 있나요?",
    answer: "눈 상태와 생활 방식에 따라 권하지 않는 경우도 있습니다. 정밀 검사 후 의료진과 상의해 결정합니다.",
    linkLabel: "인공수정체 선택",
    linkHref: "/cataract/about",
  },
  {
    group: "망막",
    question: "당뇨가 있으면 눈 검사를 받아야 하나요?",
    answer: "눈에 불편함이 없더라도 정기적으로 안저검사를 받아 망막 상태를 확인하는 것이 좋습니다.",
    linkLabel: "당뇨망막병증",
    linkHref: "/retina/diabetic",
  },
  {
    group: "망막",
    question: "날파리 같은 것이 보이는데 치료해야 하나요?",
    answer: "비문증은 경과를 지켜보는 경우가 많지만, 갑자기 많아지거나 번쩍임이 함께 보이면 바로 검사를 받으세요.",
    linkLabel: "비문증",
    linkHref: "/retina/floaters",
  },
];
