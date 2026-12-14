import { getRouteApi } from "@tanstack/react-router";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { currencyName } from "@/lib/money";

import { CurrencyList } from "../components/currency-list";
import { CurrencyRates } from "../components/currency-rates";
import { RangeFilter } from "../components/range-filter";

const route = getRouteApi("/monedas/$code");

export function CurrencyPage() {
  const { code } = route.useParams();
  const range = route.useSearch();
  const navigate = route.useNavigate();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <CurrencyList />
      <div className="space-y-6">
        <PageHeader
          title={`${currencyName(code)} (${code})`}
          description={
            code === "USD"
              ? "Tipo de cambio oficial, del servicio web del BCN."
              : "Valor frente al dólar, del PDF que publica el BCN cada día hábil."
          }
        />
        <RangeFilter
          range={range}
          onChange={(search) =>
            void navigate({ search, replace: true, resetScroll: false })
          }
        />
        <Card>
          <CardContent>
            <CurrencyRates code={code} range={range} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
