import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { QueryError } from "@/components/shared/query-error";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { currencyName } from "@/lib/money";
import { useCurrencyCodes } from "@/services/series/series.service";

/** "Dólar" also matches "dolar". */
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function CurrencyList() {
  const [search, setSearch] = useState("");
  const { data = [], error, isPending, isError, refetch } = useCurrencyCodes();
  const codes = data.filter((code) =>
    normalize(`${code} ${currencyName(code)}`).includes(normalize(search)),
  );

  return (
    <div className="space-y-3">
      <Input
        type="search"
        aria-label="Buscar una moneda"
        placeholder="Buscar una moneda"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {isPending && <Skeleton className="h-56 w-full lg:h-96" />}
      {isError && <QueryError error={error} onRetry={() => void refetch()} />}
      <nav
        aria-label="Monedas"
        className="max-h-56 overflow-y-auto rounded-lg border bg-card p-1 empty:hidden lg:max-h-[38rem]"
      >
        {codes.map((code) => (
          <Link
            key={code}
            to="/monedas/$code"
            params={{ code }}
            search={(range) => range}
            resetScroll={false}
            className="flex gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted"
            activeProps={{ className: "bg-muted font-medium text-link" }}
            activeOptions={{ includeSearch: false }}
          >
            <span className="w-9 shrink-0 font-medium">{code}</span>
            <span className="truncate">{currencyName(code)}</span>
          </Link>
        ))}
      </nav>
      {!isPending && !isError && codes.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Ninguna moneda coincide con la búsqueda.
        </p>
      )}
    </div>
  );
}
