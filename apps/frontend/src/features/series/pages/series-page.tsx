import { useState } from "react";

import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { QueryError } from "@/components/shared/query-error";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useSeries } from "@/services/series/series.service";

import { seriesColumns } from "../lib/series-columns";

export function SeriesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const { data, error, isPending, isError, refetch } = useSeries();

  // The official rate goes first: it is the most used, and "O" left it last.
  const series = data
    ?.filter(
      (item) =>
        (category === "ALL" || item.category === category) &&
        `${item.code} ${item.name}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .toSorted(
      (a, b) =>
        Number(b.category === "OFFICIAL_RATE") -
        Number(a.category === "OFFICIAL_RATE"),
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Series y CSV"
        description="Cada serie guarda un valor por fecha. El CSV trae la serie completa, con la revisión y el documento de cada valor."
      />
      <div className="flex flex-wrap gap-3">
        <Input
          type="search"
          aria-label="Buscar una serie"
          placeholder="Buscar por código o nombre"
          className="max-w-xs"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Categoría" className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas las categorías</SelectItem>
            <SelectItem value="OFFICIAL_RATE">Tipo oficial</SelectItem>
            <SelectItem value="FOREIGN_CURRENCY">Otras monedas</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Card>
        <CardContent>
          {isPending && <Skeleton className="h-96 w-full" />}
          {isError && (
            <QueryError error={error} onRetry={() => void refetch()} />
          )}
          {series && (
            <DataTable
              key={`${category}:${search}`}
              data={series}
              columns={seriesColumns}
              emptyMessage="Ninguna serie coincide con el filtro."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
