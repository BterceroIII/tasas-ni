import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { RatePlot, type RatePlotProps } from "./rate-plot";

/** For a screen reader it is an image. Each page adds a table with the values. */
export function RateChart({
  label,
  ...props
}: RatePlotProps & { label: string }) {
  return (
    <div role="img" aria-label={label} className="h-72">
      <Suspense fallback={<Skeleton className="size-full" />}>
        <RatePlot {...props} />
      </Suspense>
    </div>
  );
}
