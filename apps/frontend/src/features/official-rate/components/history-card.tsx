import { Download } from "lucide-react";

import { QueryError } from "@/components/shared/query-error";
import { RateChart } from "@/components/shared/rate-chart";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { today } from "@/lib/dates";
import {
  getCsvUrl,
  useOfficialHistory,
  type HistoryPoint,
} from "@/services/series/series.service";

import { YearlyTable } from "./yearly-table";

const lines = [
  { key: "value", label: "C$ por dólar", color: "var(--chart-1)" },
];
const fixedRate = { date: "2024-01-01", label: "Tasa fija" };

/** One point a month is enough to draw 15 years. It leaves out future days. */
function toMonthly(history: HistoryPoint[]): HistoryPoint[] {
  const limit = today();
  return history.filter(
    ({ date }) => date === limit || (date < limit && date.endsWith("-01")),
  );
}

export function HistoryCard() {
  const { data, error, isPending, isError, refetch } = useOfficialHistory();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Córdobas por dólar desde 2012</h2>
        </CardTitle>
        <CardDescription>
          El córdoba perdió valor cada día hasta 2023. Desde el 1 de enero de
          2024 la tasa no cambia. El gráfico usa el valor del día 1 de cada mes.
        </CardDescription>
        <CardAction>
          <Button asChild variant="outline" size="sm">
            <a
              href={getCsvUrl("OFFICIAL_USD_NIO")}
              download="OFFICIAL_USD_NIO.csv"
              aria-label="Descargar CSV con todos los días desde 2012"
            >
              <Download aria-hidden="true" />
              Descargar CSV
            </a>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        {isPending && <Skeleton className="h-72 w-full" />}
        {isError && <QueryError error={error} onRetry={() => void refetch()} />}
        {data && (
          <>
            <RateChart
              data={toMonthly(data)}
              lines={lines}
              mark={fixedRate}
              label="Gráfico de córdobas por dólar, de enero de 2012 a hoy. Los valores por año están en la tabla siguiente."
            />
            <YearlyTable history={data} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
