import { DocumentLink } from "@/components/shared/document-link";
import { QueryError } from "@/components/shared/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { formatLongDate } from "@/lib/dates";
import { useLatestOfficialRate } from "@/services/exchange-rates/exchange-rates.service";

export function LatestRate() {
  const { data, error, isPending, isError, refetch } = useLatestOfficialRate();

  return (
    <section className="space-y-4">
      <h1 className="text-lg font-medium text-muted-foreground">
        Tipo de cambio oficial del dólar
      </h1>
      {isPending && <Skeleton className="h-20 w-72" />}
      {isError && <QueryError error={error} onRetry={() => void refetch()} />}
      {data && (
        <>
          <p className="text-5xl font-semibold tabular-nums sm:text-7xl">
            <span className="text-primary">C$</span> {data.rate}
          </p>
          <p className="max-w-[45ch] text-muted-foreground">
            Valor del {formatLongDate(data.date)}. Cada valor de este sitio se
            puede seguir hasta el documento del BCN del que salió.
          </p>
          <DocumentLink documentId={data.documentId} />
        </>
      )}
    </section>
  );
}
