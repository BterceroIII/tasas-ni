import { createColumnHelper } from "@tanstack/react-table";

import { DocumentLink } from "@/components/shared/document-link";
import { formatShortDate } from "@/lib/dates";
import type { CurrencyRate } from "@/schema/exchange-rates";

const column = createColumnHelper<CurrencyRate>();

export const rateColumns = [
  column.accessor("date", {
    header: "Fecha",
    cell: ({ getValue }) => formatShortDate(getValue()),
  }),
  column.accessor("buy", {
    header: "Compra",
    cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
    sortingFn: (a, b) => Number(a.original.buy) - Number(b.original.buy),
  }),
  column.accessor("sell", {
    header: "Venta",
    cell: ({ getValue }) => (
      <span className="tabular-nums">{getValue() ?? "No se publica"}</span>
    ),
    enableSorting: false,
  }),
  column.accessor("documentId", {
    header: "Origen",
    cell: ({ getValue }) => <DocumentLink documentId={getValue()} />,
    enableSorting: false,
  }),
];

/** The official rate and some currencies have only one value. */
export const singleValueColumns = [
  rateColumns[0],
  column.accessor("buy", {
    header: "Valor",
    cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
    sortingFn: (a, b) => Number(a.original.buy) - Number(b.original.buy),
  }),
  rateColumns[3],
];
