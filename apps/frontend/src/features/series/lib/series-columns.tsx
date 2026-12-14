import { createColumnHelper } from "@tanstack/react-table";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Series } from "@/schema/series";
import { getCsvUrl } from "@/services/series/series.service";

const column = createColumnHelper<Series>();

export const seriesColumns = [
  column.accessor("code", {
    header: "Código",
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  column.accessor("name", { header: "Nombre" }),
  column.accessor("unit", { header: "Unidad" }),
  column.display({
    id: "csv",
    header: "Descarga",
    cell: ({ row: { original } }) => (
      <Button asChild variant="outline" size="sm">
        <a
          href={getCsvUrl(original.code)}
          download={`${original.code}.csv`}
          aria-label={`Descargar ${original.code} en CSV`}
        >
          <Download aria-hidden="true" />
          CSV
        </a>
      </Button>
    ),
  }),
];
