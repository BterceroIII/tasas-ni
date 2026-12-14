import { createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/dates";
import type { IngestionRun } from "@/schema/ingestion";

import { sourceLabels, statusLabels } from "./labels";

const column = createColumnHelper<IngestionRun>();

export const runColumns = [
  column.accessor("startedAt", {
    header: "Inicio",
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  column.accessor("source", {
    header: "Fuente",
    cell: ({ getValue }) => sourceLabels[getValue()],
  }),
  column.accessor("status", {
    header: "Estado",
    cell: ({ getValue }) => {
      const { label, icon: Icon, className } = statusLabels[getValue()];
      return (
        <Badge variant="outline" className={className}>
          <Icon aria-hidden="true" />
          {label}
        </Badge>
      );
    },
  }),
  column.accessor("newRecords", {
    header: "Nuevos",
    cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
  }),
  column.accessor("error", {
    header: "Detalle",
    cell: ({ getValue }) => (
      <span className="block min-w-64 text-sm whitespace-pre-line text-muted-foreground">
        {getValue() ?? "Sin errores"}
      </span>
    ),
    enableSorting: false,
  }),
];
