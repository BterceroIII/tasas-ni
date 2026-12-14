import { useQuery } from "@tanstack/react-query";

import {
  currencyRateSchema,
  officialRateSchema,
  type CurrencyRate,
  type DateRange,
  type OfficialRate,
} from "@/schema/exchange-rates";
import { api } from "@/services/api";

export const exchangeRatesQueryKey = ["exchange-rates"] as const;

/** Shows the official rate with the same shape as the other currencies. */
function toCurrencyRate({ date, rate, documentId }: OfficialRate) {
  return {
    code: "USD",
    date,
    unit: "NIO por USD",
    buy: rate,
    sell: null,
    documentId,
  } satisfies CurrencyRate;
}

export async function fetchLatestOfficialRate() {
  const { data } = await api.get("/exchange-rates/official/latest");
  return officialRateSchema.parse(data);
}

export async function fetchOfficialRate(date: string) {
  const { data } = await api.get(`/exchange-rates/official/${date}`);
  return officialRateSchema.parse(data);
}

export async function fetchRate(
  code: string,
  date: string,
): Promise<CurrencyRate> {
  if (code === "USD") return toCurrencyRate(await fetchOfficialRate(date));
  const { data } = await api.get(
    `/exchange-rates/currencies/${encodeURIComponent(code)}/${date}`,
  );
  return currencyRateSchema.parse(data);
}

export async function fetchRates(
  code: string,
  range: DateRange,
): Promise<CurrencyRate[]> {
  if (code === "USD") {
    const { data } = await api.get("/exchange-rates/official", {
      params: range,
    });
    return officialRateSchema.array().parse(data).map(toCurrencyRate);
  }
  const { data } = await api.get(
    `/exchange-rates/currencies/${encodeURIComponent(code)}`,
    { params: range },
  );
  return currencyRateSchema.array().parse(data);
}

export function useLatestOfficialRate() {
  return useQuery({
    queryKey: [...exchangeRatesQueryKey, "latest"],
    queryFn: fetchLatestOfficialRate,
  });
}

/** Rates of a currency and of the dollar on the same date. */
export function useConversionRates(
  code: string,
  date: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: [...exchangeRatesQueryKey, "conversion", code, date],
    queryFn: async () => {
      const [rate, official] = await Promise.all([
        fetchRate(code, date),
        fetchOfficialRate(date),
      ]);
      return { rate, official };
    },
    enabled,
  });
}

export function useRates(code: string, range: DateRange) {
  return useQuery({
    queryKey: [...exchangeRatesQueryKey, "range", code, range],
    queryFn: () => fetchRates(code, range),
    // A new range keeps the chart in place. Another currency does not: its old
    // values under a new name would be wrong.
    placeholderData: (previous, query) =>
      query?.queryKey[2] === code ? previous : undefined,
  });
}
