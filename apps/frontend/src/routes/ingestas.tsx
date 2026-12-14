import { createFileRoute } from "@tanstack/react-router";

import { IngestionPage } from "@/features/ingestion/pages/ingestion-page";

export const Route = createFileRoute("/ingestas")({
  component: IngestionPage,
});
