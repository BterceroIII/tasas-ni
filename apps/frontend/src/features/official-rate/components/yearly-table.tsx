import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { today } from "@/lib/dates";
import type { HistoryPoint } from "@/services/series/series.service";

/** Same data as the chart, as text: for closing a year and for screen readers. */
export function YearlyTable({ history }: { history: HistoryPoint[] }) {
  const values = new Map(history.map(({ date, value }) => [date, value]));
  const currentYear = Number(today().slice(0, 4));
  const years = Array.from(
    { length: currentYear - 2012 + 1 },
    (_, index) => currentYear - index,
  );

  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer rounded-sm py-1 font-medium text-link underline-offset-4 hover:underline">
        Ver los valores por año
      </summary>
      <Table className="mt-3 max-w-lg tabular-nums">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Año</TableHead>
            <TableHead scope="col">1 de enero</TableHead>
            <TableHead scope="col">31 de diciembre</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {years.map((year) => (
            <TableRow key={year}>
              <TableHead scope="row">{year}</TableHead>
              <TableCell>
                {values.get(`${year}-01-01`)?.toFixed(4) ?? "Sin dato"}
              </TableCell>
              <TableCell>
                {values.get(`${year}-12-31`)?.toFixed(4) ?? "Sin dato"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  );
}
