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
import { currencyName } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { DateRange } from "@/schema/exchange-rates";
import { useRates } from "@/services/exchange-rates/exchange-rates.service";

import { toChartPoints } from "../lib/chart-points";
import { rateColumns, singleValueColumns } from "../lib/rate-columns";

const buyAndSell = [
  { key: "buy", label: "Compra", color: "var(--chart-1)" },
  { key: "sell", label: "Venta", color: "var(--chart-2)", dashed: true },
];
const singleValue = [{ ...buyAndSell[0], label: "Valor" }];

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
            carga por partes desde Ingestas.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const hasSell = rates.some(({ sell }) => sell !== null);
  return (
    <div
      className={cn(
        "space-y-8 transition-opacity",
        query.isPlaceholderData && "opacity-60",
      )}
    >
      <p className="text-sm text-muted-foreground">
        Los valores están en{" "}
        <strong className="font-medium">{last.unit}</strong>.
      </p>
      <RateChart
        data={toChartPoints(rates)}
        lines={hasSell ? buyAndSell : singleValue}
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
