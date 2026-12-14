import { ConverterCard } from "../components/converter-card";
import { HistoryCard } from "../components/history-card";
import { LatestRate } from "../components/latest-rate";

export function OfficialRatePage() {
  return (
    <div className="space-y-10">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <LatestRate />
        <ConverterCard />
      </div>
      <HistoryCard />
    </div>
  );
}
