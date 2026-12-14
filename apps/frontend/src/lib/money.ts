import type { CurrencyRate } from "@/schema/exchange-rates";

const money = new Intl.NumberFormat("es-NI", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatMoney = (value: number) => money.format(value);

const names = new Intl.DisplayNames("es", { type: "currency" });

/** "EUR" to "Euro". An unknown code returns the same code. */
export function currencyName(code: string): string {
  const name = names.of(code) ?? code;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** "Dólar" also matches "dolar". */
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const matchesCurrency = (code: string, search: string) =>
  normalize(`${code} ${currencyName(code)}`).includes(normalize(search.trim()));

const smallRate = new Intl.NumberFormat("en-US", {
  minimumSignificantDigits: 6,
  maximumSignificantDigits: 6,
});

/** The BCN uses 4 decimals. Below 1 they are too few to repeat the operation. */
export const formatRate = (value: number) =>
  value >= 1 ? value.toFixed(4) : smallRate.format(value);

/** Some currencies come as "USD por EUR" and the others as "JPY por USD". */
export const isQuotedInDollars = (rate: CurrencyRate) =>
  rate.unit.startsWith("USD por");

/** Córdobas for one unit of the currency. */
export function cordobasPerUnit(
  rate: CurrencyRate,
  cordobasPerDollar: number,
): number {
  if (rate.code === "USD") return cordobasPerDollar;
  const value = Number(rate.buy);
  return isQuotedInDollars(rate)
    ? value * cordobasPerDollar
    : cordobasPerDollar / value;
}
