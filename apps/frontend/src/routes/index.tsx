import { createFileRoute } from "@tanstack/react-router";

import { OfficialRatePage } from "@/features/official-rate/pages/official-rate-page";

export const Route = createFileRoute("/")({
  component: OfficialRatePage,
});
