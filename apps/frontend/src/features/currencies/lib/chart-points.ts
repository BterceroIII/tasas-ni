import type { CurrencyRate } from "@/schema/exchange-rates";

// The longest holiday of the BCN is shorter: more days mean missing data.
const MAX_GAP = 12 * 86_400_000;

export const isGap = (from: string, to: string) =>
  Date.parse(to) - Date.parse(from) > MAX_GAP;

/** Adds an empty point in each gap, so the chart does not invent a line. */
export function toChartPoints(rates: CurrencyRate[]) {
  return rates.flatMap(({ date, buy, sell }, index) => {
    const point = {
      date,
      buy: Number(buy),
      sell: sell === null ? null : Number(sell),
    };
    const previous = rates[index - 1]?.date ?? date;
    if (!isGap(previous, date)) return [point];

    const middle = new Date((Date.parse(previous) + Date.parse(date)) / 2);
    return [
      { date: middle.toISOString().slice(0, 10), buy: null, sell: null },
      point,
    ];
  });
}
