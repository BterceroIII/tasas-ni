import { CalendarX } from "lucide-react";

import { DataTable } from "@/components/shared/data-table";
import { QueryError } from "@/components/shared/query-error";
import { RateChart } from "@/components/shared/rate-chart";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { formatShortDate } from "@/lib/dates";
import { currencyName } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { DateRange } from "@/schema/exchange-rates";
import { useRates } from "@/services/exchange-rates/exchange-rates.service";

import { isGap, toChartPoints } from "../lib/chart-points";
import { rateColumns, singleValueColumns } from "../lib/rate-columns";

const buyAndSell = {
  buy: { label: "Compra", color: "var(--chart-1)" },
  sell: { label: "Venta", color: "var(--chart-2)" },
};
const singleValue = { buy: { ...buyAndSell.buy, label: "Valor" } };

const newestFirst = [{ id: "date", desc: true }];

type CurrencyRatesProps = {
  code: string;
  range: DateRange;
};

export function CurrencyRates({ code, range }: CurrencyRatesProps) {
  const query = useRates(code, range);

  if (query.isPending) return <Skeleton className="h-96 w-full" />;
  if (query.isError) {
    return (
      <QueryError error={query.error} onRetry={() => void query.refetch()} />
    );
  }

  const rates = query.data;
  const last = rates.at(-1);
  if (!last) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarX aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No hay valores en este periodo</EmptyTitle>
          <EmptyDescription>
            Elige otras fechas. El histórico de las monedas del PDF diario se
            carga por partes.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const first = rates[0];
  const isPartial = isGap(range.from, first.date) || isGap(last.date, range.to);
  const hasGaps = rates.some(
    ({ date }, index) => index > 0 && isGap(rates[index - 1].date, date),
  );
  const hasSell = rates.some(({ sell }) => sell !== null);
  return (
    <div
      className={cn(
        "space-y-8 transition-opacity",
        query.isPlaceholderData && "opacity-60",
      )}
    >
      <div className="max-w-[70ch] space-y-1 text-sm text-muted-foreground">
        <p>
          Los valores están en{" "}
          <strong className="font-medium">{last.unit}</strong>.
        </p>
        {isPartial && !query.isPlaceholderData && (
          <p>
            En este periodo solo hay valores del {formatShortDate(first.date)}{" "}
            al {formatShortDate(last.date)}.
          </p>
        )}
        {hasGaps && <p>La zona gris son días sin datos cargados.</p>}
      </div>
      <RateChart
        data={toChartPoints(rates)}
        config={hasSell ? buyAndSell : singleValue}
        label={`Gráfico de ${currencyName(code)}, ${last.unit}. Los valores están en la tabla siguiente.`}
      />
      <DataTable
        key={code}
        data={rates}
        columns={hasSell ? rateColumns : singleValueColumns}
        initialSorting={newestFirst}
        emptyMessage="No hay valores en este periodo."
      />
    </div>
  );
}
