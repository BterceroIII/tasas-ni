import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/dates";
import type { CurrencyRate } from "@/schema/exchange-rates";

type DocumentLinkProps = {
  rate: Pick<CurrencyRate, "code" | "date" | "documentId">;
};

export function DocumentLink({
  rate: { code, date, documentId },
}: DocumentLinkProps) {
  return (
    <Button asChild variant="link" size="sm" className="h-auto min-h-6 px-0!">
      <Link
        to="/documentos/$id"
        params={{ id: documentId }}
        search={{ code, date }}
      >
        <FileText aria-hidden="true" />
        <span>
          Ver documento
          <span className="sr-only">
            {" "}
            de {code}, {formatShortDate(date)}
          </span>
        </span>
      </Link>
    </Button>
  );
}
