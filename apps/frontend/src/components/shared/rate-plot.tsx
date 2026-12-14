import { use, useId } from "react";

import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatLongDate } from "@/lib/dates";
import { rechartsPromise } from "@/lib/recharts";

const TWO_YEARS = 730 * 86_400_000;

const yearFormat = new Intl.DateTimeFormat("es-NI", {
  year: "numeric",
  timeZone: "UTC",
});
const dayFormat = new Intl.DateTimeFormat("es-NI", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

type Point = { date: string } & Record<string, number | string | null>;

export type RatePlotProps = {
  data: Point[];
  /** One area for each key. The second one is dashed, to show the first. */
  config: ChartConfig;
  /** Vertical mark on a date. */
  mark?: { date: string; label: string };
};

/** January 1 of each year, so each label sits where its year starts. */
function yearStarts(first: number, last: number): number[] {
  const ticks: number[] = [];
  let year = new Date(first).getUTCFullYear();
  for (; Date.UTC(year) <= last; year++) {
    if (Date.UTC(year) >= first) ticks.push(Date.UTC(year));
  }
  return ticks;
}

/**
 * Chart with a real time axis. A point with only null values is a gap: it
 * cuts the area and gets a gray zone. A value alone between two gaps is a dot.
 */
export function RatePlot({ data, config, mark }: RatePlotProps) {
  const {
    Area,
    AreaChart,
    CartesianGrid,
    Legend,
    ReferenceArea,
    ReferenceLine,
    Tooltip,
    XAxis,
    YAxis,
  } = use(rechartsPromise);
  const id = useId();
  const keys = Object.keys(config);
  const points = data.map((point, index) => ({
    ...point,
    time: Date.parse(point.date),
    // It travels with the point: while the chart moves to another range,
    // recharts still draws the old points, and their index means nothing here.
    alone: Object.fromEntries(
      keys.map((key) => [
        key,
        point[key] !== null &&
          data[index - 1]?.[key] == null &&
          data[index + 1]?.[key] == null,
      ]),
    ),
  }));
  const first = points[0]?.time ?? 0;
  const last = points.at(-1)?.time ?? 0;
  const isLong = last - first > TWO_YEARS;
  const gaps = data.flatMap((point, index) => {
    if (keys.some((key) => point[key] !== null)) return [];
    const [start, end] = [points[index - 1].time, points[index + 1].time];
    return [{ start, end, isWide: (end - start) / (last - first) > 0.25 }];
  });

  return (
    <ChartContainer config={config} className="aspect-auto size-full">
      <AreaChart
        data={points}
        // Its focusable svg cannot live inside role="img": the table is the way in.
        accessibilityLayer={false}
        margin={{ top: 24, right: 16, bottom: 0, left: 0 }}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--highlight)"
              className="[stop-opacity:0.5] dark:[stop-opacity:0.2]"
            />
            <stop
              offset="95%"
              stopColor="var(--highlight)"
              stopOpacity={0.02}
            />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        {gaps.map(({ start, end, isWide }) => (
          <ReferenceArea
            key={start}
            x1={start}
            x2={end}
            fill="var(--muted)"
            fillOpacity={0.6}
            label={
              isWide
                ? { value: "Sin datos", fill: "var(--muted-foreground)" }
                : undefined
            }
          />
        ))}
        <XAxis
          dataKey="time"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          ticks={isLong ? yearStarts(first, last) : undefined}
          tickFormatter={(time: number) =>
            (isLong ? yearFormat : dayFormat).format(time)
          }
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
        />
        <YAxis
          domain={["auto", "auto"]}
          tickLine={false}
          axisLine={false}
          width={64}
        />
        <Tooltip
          // With animation it slides in from the corner, over the first points.
          isAnimationActive={false}
          content={
            <ChartTooltipContent
              title={(point: Point) => formatLongDate(point.date)}
              formatValue={(value) => value.toFixed(4)}
            />
          }
        />
        {keys.length > 1 && <Legend content={<ChartLegendContent />} />}
        {mark && (
          <ReferenceLine
            x={Date.parse(mark.date)}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            label={{
              value: mark.label,
              position: "top",
              fill: "var(--muted-foreground)",
            }}
          />
        )}
        {keys.map((key, index) => (
          <Area
            key={key}
            dataKey={key}
            type="monotone"
            stroke={`var(--color-${key})`}
            strokeWidth={2}
            strokeDasharray={index > 0 ? "6 5" : undefined}
            fill={index > 0 ? "none" : `url(#${id})`}
            animationDuration={500}
            animationEasing="ease-out"
            dot={({ key: dotKey, cx, cy, payload }) =>
              (payload as (typeof points)[number]).alone[key] ? (
                <circle
                  key={dotKey}
                  cx={cx}
                  cy={cy}
                  r={4}
                  fill={`var(--color-${key})`}
                />
              ) : (
                <g key={dotKey} />
              )
            }
          />
        ))}
      </AreaChart>
    </ChartContainer>
  );
}
