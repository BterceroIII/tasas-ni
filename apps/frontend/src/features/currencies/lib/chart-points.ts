import type { CurrencyRate } from "@/schema/exchange-rates";

// The longest holiday of the BCN is shorter: more days mean missing data.
const MAX_GAP = 12 * 86_400_000;

/** Adds an empty point in each gap, so the chart does not invent a line. */
export function toChartPoints(rates: CurrencyRate[]) {
  return rates.flatMap(({ date, buy, sell }, index) => {
    const point = {
      date,
      buy: Number(buy),
      sell: sell === null ? null : Number(sell),
    };
    const end = Date.parse(date);
    const start = Date.parse(rates[index - 1]?.date ?? date);
    if (end - start <= MAX_GAP) return [point];

    const middle = new Date((start + end) / 2).toISOString().slice(0, 10);
    return [{ date: middle, buy: null, sell: null }, point];
  });
}
