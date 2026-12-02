import ProcedurePage from "./procedure/ProcedurePage";
import { SMILE } from "./data/smile";

/** 시력교정 — 스마일라식 (Smile 4 me). 원고는 data/smile.tsx, 틀은 procedure/ProcedurePage.tsx */
export default function SmilePage() {
  return <ProcedurePage d={SMILE} />;
}
