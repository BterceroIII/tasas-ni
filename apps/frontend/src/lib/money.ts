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

/**
 * Córdobas for one unit of the currency. The source quotes some currencies as
 * "USD por EUR" and the others as "JPY por USD", so the operation changes.
 */
export function cordobasPerUnit(
  rate: CurrencyRate,
  cordobasPerDollar: number,
): number {
  if (rate.code === "USD") return cordobasPerDollar;
  const value = Number(rate.buy);
  return rate.unit.startsWith("USD por")
    ? value * cordobasPerDollar
    : cordobasPerDollar / value;
}
