import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getApiErrorMessage } from "@/services/api";

type QueryErrorProps = {
  error: unknown;
  onRetry: () => void;
};

export function QueryError({ error, onRetry }: QueryErrorProps) {
  return (
    <Empty role="alert">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <AlertCircle aria-hidden="true" className="text-error" />
        </EmptyMedia>
        <EmptyTitle className="text-base">
          {getApiErrorMessage(error)}
        </EmptyTitle>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Reintentar
        </Button>
      </EmptyContent>
    </Empty>
  );
}
