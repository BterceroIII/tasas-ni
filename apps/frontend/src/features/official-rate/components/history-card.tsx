import { QueryError } from "@/components/shared/query-error";
import { RateChart } from "@/components/shared/rate-chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { today } from "@/lib/dates";
import {
  useOfficialHistory,
  type HistoryPoint,
} from "@/services/series/series.service";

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
          2024 la tasa no cambia.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending && <Skeleton className="h-72 w-full" />}
        {isError && <QueryError error={error} onRetry={() => void refetch()} />}
        {data && (
          <RateChart
            data={toMonthly(data)}
            lines={lines}
            mark={fixedRate}
            label="Córdobas por dólar, de enero de 2012 a hoy"
          />
        )}
      </CardContent>
    </Card>
  );
}
