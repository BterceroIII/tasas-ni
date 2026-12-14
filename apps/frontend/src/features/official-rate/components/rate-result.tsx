import { CopyButton } from "@/components/shared/copy-button";
import { DocumentLink } from "@/components/shared/document-link";
import { formatWeekdayDate } from "@/lib/dates";
import {
  cordobasPerUnit,
  currencyName,
  formatRate,
  isQuotedInDollars,
} from "@/lib/money";
import type { CurrencyRate, OfficialRate } from "@/schema/exchange-rates";

type RateResultProps = {
  rate: CurrencyRate;
  official: OfficialRate;
};

export function RateResult({ rate, official }: RateResultProps) {
  const isDollar = rate.code === "USD";
  const value = isDollar
    ? official.rate
    : formatRate(cordobasPerUnit(rate, Number(official.rate)));

  return (
    <div className="space-y-5">
      <output className="block space-y-2">
        <span className="-ml-2 block w-fit bg-highlight px-2 py-1 text-3xl font-semibold whitespace-nowrap text-highlight-foreground tabular-nums min-[22.5rem]:text-4xl sm:text-6xl">
          C$ {value}
        </span>
        <span className="block text-pretty">
          por 1 {currencyName(rate.code).toLowerCase()}, el{" "}
          {formatWeekdayDate(rate.date)}
        </span>
      </output>
      {!isDollar && (
        <Calculation rate={rate} official={official} value={value} />
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <CopyButton value={value} label="Copiar tasa" isPrimary />
        {isDollar && <DocumentLink rate={rate} />}
      </div>
    </div>
  );
}

/** The documents have the two factors, not the product: both need a link. */
function Calculation({
  rate,
  official,
  value,
}: RateResultProps & { value: string }) {
  const side = rate.sell === null ? "Valor" : "Compra";
  const operation = isQuotedInDollars(rate)
    ? `${rate.buy} × ${official.rate}`
    : `${official.rate} ÷ ${rate.buy}`;

  return (
    <div className="max-w-lg space-y-2 text-sm">
      <p className="text-muted-foreground">
        El BCN no publica este valor en córdobas. Se calcula con dos valores que
        sí publicó para ese día:
      </p>
      <ul className="divide-y border-y">
        <li className="flex flex-wrap items-center justify-between gap-x-4 py-1.5">
          <span className="tabular-nums">
            {side}: {rate.buy} {rate.unit}
          </span>
          <DocumentLink rate={rate} />
        </li>
        <li className="flex flex-wrap items-center justify-between gap-x-4 py-1.5">
          <span className="tabular-nums">
            Tipo oficial: {official.rate} C$ por USD
          </span>
          <DocumentLink rate={{ ...official, code: "USD" }} />
        </li>
      </ul>
      <p className="tabular-nums">
        {operation} ≈ {value}
      </p>
    </div>
  );
}
