import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { RatePlot, type RatePlotProps } from "./rate-plot";

/** For a screen reader it is an image. Each page adds a table with the values. */
export function RateChart({
  label,
  ...props
}: RatePlotProps & { label: string }) {
  return (
    <figure className="space-y-3">
      {props.lines.length > 1 && (
        <figcaption className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {props.lines.map((line) => (
            <span key={line.key} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn("w-5 border-t-2", line.dashed && "border-dashed")}
                style={{ borderColor: line.color }}
              />
              {line.label}
            </span>
          ))}
        </figcaption>
      )}
      <div role="img" aria-label={label} className="h-72 text-xs">
        <Suspense fallback={<Skeleton className="size-full" />}>
          <RatePlot {...props} />
        </Suspense>
      </div>
    </figure>
  );
}
