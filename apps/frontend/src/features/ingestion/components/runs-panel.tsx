import { DataTable } from "@/components/shared/data-table";
import { QueryError } from "@/components/shared/query-error";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useIngestionRuns } from "@/services/ingestion/ingestion.service";

import { runColumns } from "../lib/run-columns";
import { StartIngestionForm } from "./start-ingestion-form";

export function RunsPanel({ adminKey }: { adminKey: string }) {
  const { data, error, isPending, isError, refetch } =
    useIngestionRuns(adminKey);

  return (
    <div className="space-y-6">
      <StartIngestionForm adminKey={adminKey} />
      <Card>
        <CardContent>
          {isPending && <Skeleton className="h-72 w-full" />}
          {isError && (
            <QueryError error={error} onRetry={() => void refetch()} />
          )}
          {data && (
            <DataTable
              data={data}
              columns={runColumns}
              emptyMessage="Todavía no hay ingestas."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
