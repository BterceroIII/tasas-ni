import { DocumentLink } from "@/components/shared/document-link";
import { QueryError } from "@/components/shared/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/money";
import { isNotFound } from "@/services/api";

import type { useConverter } from "../hooks/use-converter";

type ConverterResultProps = Pick<
  ReturnType<typeof useConverter>,
  "query" | "result"
>;

export function ConverterResult({ query, result }: ConverterResultProps) {
  if (query.isLoading) return <Skeleton className="h-19 w-full" />;

  if (isNotFound(query.error)) {
    return (
      <p className="text-sm text-muted-foreground">
        El BCN no publicó esa moneda en la fecha elegida, o todavía no está
        cargada. No hay publicación los fines de semana ni los feriados.
      </p>
    );
  }

  if (query.isError) {
    return (
      <QueryError error={query.error} onRetry={() => void query.refetch()} />
    );
  }

  if (!result) {
    return (
      <p className="text-sm text-muted-foreground">
        Completa el monto y la fecha para ver el resultado.
      </p>
    );
  }

  const prefix = result.currency === "NIO" ? "C$" : result.currency;
  return (
    <div className="space-y-1">
      <output className="block text-3xl font-semibold break-words tabular-nums">
        {prefix} {formatMoney(result.value)}
      </output>
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm text-muted-foreground">
        <span className="tabular-nums">
          1 {result.source} = C$ {result.perUnit.toFixed(4)}
        </span>
        <DocumentLink documentId={result.documentId} />
      </div>
    </div>
  );
}
