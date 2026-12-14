import { createFileRoute } from "@tanstack/react-router";

import { CurrencyPage } from "@/features/currencies/pages/currency-page";
import { rangeSearchSchema } from "@/schema/exchange-rates";

export const Route = createFileRoute("/monedas/$code")({
  validateSearch: rangeSearchSchema,
  component: CurrencyPage,
});
