import { createFileRoute } from "@tanstack/react-router";

import { OfficialRatePage } from "@/features/official-rate/pages/official-rate-page";
import { rateSearchSchema } from "@/schema/exchange-rates";

export const Route = createFileRoute("/")({
  validateSearch: rateSearchSchema,
  component: OfficialRatePage,
});
