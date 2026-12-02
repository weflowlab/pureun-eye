import ProcedurePage from "./procedure/ProcedurePage";
import { LASEK } from "./data/lasek";

/** 시력교정 — 라섹. 원고는 data/lasek.tsx, 틀은 procedure/ProcedurePage.tsx */
export default function LasekPage() {
  return <ProcedurePage d={LASEK} />;
}
