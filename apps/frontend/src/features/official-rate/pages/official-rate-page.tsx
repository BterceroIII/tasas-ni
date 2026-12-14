import { useRouterState } from "@tanstack/react-router";

import { PageHeader } from "@/components/shared/page-header";

import { HistoryCard } from "../components/history-card";
import { RateCard } from "../components/rate-card";

export function OfficialRatePage() {
  // Typing replaces the current entry of the history. A link, "back" or
  // "forward" moves to another one, and the form starts again from its URL.
  // "resolved", because the plain location changes before the search does.
  const entry = useRouterState({
    select: ({ resolvedLocation }) => resolvedLocation?.state.__TSR_index,
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tipo de cambio por fecha"
        description="Elige una fecha para ver su tasa en córdobas y el documento del BCN del que salió."
      />
      <RateCard key={entry} />
      <HistoryCard />
    </div>
  );
}
