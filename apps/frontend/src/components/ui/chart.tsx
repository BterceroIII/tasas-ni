import { createContext, use } from "react";
import type { LegendPayload, TooltipPayload } from "recharts";

import { rechartsPromise } from "@/lib/recharts";
import { cn } from "@/lib/utils";

// The shadcn chart, with only the parts this app uses. Differences: recharts
// loads apart, and the colors are inline because the theme has both modes.

export type ChartConfig = Record<string, { label: string; color: string }>;

const ChartContext = createContext<ChartConfig>({});

/** Gives each series its color as --color-<key>. */
function ChartContainer({
  config,
  className,
  children,
}: {
  config: ChartConfig;
  className?: string;
  children: React.ReactElement;
}) {
  const { ResponsiveContainer } = use(rechartsPromise);
  const colors = Object.fromEntries(
    Object.entries(config).map(([key, { color }]) => [`--color-${key}`, color]),
  );

  return (
    <ChartContext value={config}>
      <div
        data-slot="chart"
        style={colors as React.CSSProperties}
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick-value]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-layer]:outline-hidden [&_.recharts-surface]:outline-hidden",
          className,
        )}
      >
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
    </ChartContext>
  );
}

type ChartTooltipContentProps<Point> = {
  active?: boolean;
  payload?: TooltipPayload;
  title: (point: Point) => string;
  formatValue: (value: number) => string;
};

/** recharts adds `active` and `payload`. */
function ChartTooltipContent<Point>({
  active,
  payload,
  title,
  formatValue,
}: ChartTooltipContentProps<Point>) {
  const config = use(ChartContext);
  if (!active || !payload?.length) return null;

  return (
    <div className="grid min-w-32 gap-1.5 rounded-lg border border-border/50 bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-xl">
      <p className="font-medium">{title(payload[0].payload as Point)}</p>
      {payload.map(({ dataKey, value }) => (
        <p key={String(dataKey)} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-[2px]"
            style={{ background: `var(--color-${String(dataKey)})` }}
          />
          <span className="text-muted-foreground">
            {config[String(dataKey)]?.label}
          </span>
          <span className="ml-auto pl-3 font-medium tabular-nums">
            {formatValue(Number(value))}
          </span>
        </p>
      ))}
    </div>
  );
}

/** recharts adds `payload`. */
function ChartLegendContent({
  payload,
}: {
  payload?: readonly LegendPayload[];
}) {
  const config = use(ChartContext);

  return (
    <div className="flex items-center justify-center gap-4 pt-3">
      {payload?.map(({ dataKey }) => (
        <span key={String(dataKey)} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-[2px]"
            style={{ background: `var(--color-${String(dataKey)})` }}
          />
          {config[String(dataKey)]?.label}
        </span>
      ))}
    </div>
  );
}

export { ChartContainer, ChartLegendContent, ChartTooltipContent };
