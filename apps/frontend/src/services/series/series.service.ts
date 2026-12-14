import { useQuery } from "@tanstack/react-query";

import { seriesSchema, type Series } from "@/schema/series";
import { API_BASE_URL, api } from "@/services/api";

export const seriesQueryKey = ["series"] as const;

export const getCsvUrl = (code: string) =>
  `${API_BASE_URL}/series/${code}/observations.csv`;

export async function fetchSeries() {
  const { data } = await api.get("/series");
  return seriesSchema.array().parse(data);
}

export type HistoryPoint = { date: string; value: number };

/** Whole official series. The JSON endpoint stops at 5 years; the CSV does not. */
export async function fetchOfficialHistory(): Promise<HistoryPoint[]> {
  const { data } = await api.get<string>(
    "/series/OFFICIAL_USD_NIO/observations.csv",
    { responseType: "text" },
  );
  return data
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => {
      const [date, value] = line.split(",");
      return { date, value: Number(value) };
    });
}

export function useSeries() {
  return useQuery({ queryKey: seriesQueryKey, queryFn: fetchSeries });
}

/** The dollar and every currency of the daily document, without repetition. */
export function useCurrencyCodes() {
  return useQuery({
    queryKey: seriesQueryKey,
    queryFn: fetchSeries,
    select: toCurrencyCodes,
  });
}

function toCurrencyCodes(series: Series[]): string[] {
  const codes = series.flatMap(({ code }) => {
    const match = /^FX_([A-Z]{3})_BUY$/.exec(code);
    return match ? [match[1]] : [];
  });
  return ["USD", ...codes.sort()];
}

export function useOfficialHistory() {
  return useQuery({
    queryKey: [...seriesQueryKey, "official-history"],
    queryFn: fetchOfficialHistory,
  });
}
