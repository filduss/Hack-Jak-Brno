import type { Metadata } from "next";
import { NursingChart } from "@/prototype/nursing-chart/NursingChart";

// Experiment (branch exp/nursing-chart-prototype): one-screen mock of the future NIS nursing chart
// with practice tasks and a „Co znamená co“ explain mode. Synthetic patient, nothing is stored.
export const metadata: Metadata = { title: "Prototyp: Teplotka · Digital Ready" };

export default function NursingChartPage() {
  return <NursingChart />;
}
