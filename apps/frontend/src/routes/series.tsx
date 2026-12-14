import { createFileRoute } from "@tanstack/react-router";

import { SeriesPage } from "@/features/series/pages/series-page";

export const Route = createFileRoute("/series")({
  component: SeriesPage,
});
