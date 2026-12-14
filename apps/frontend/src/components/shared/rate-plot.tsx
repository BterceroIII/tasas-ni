import { use } from "react";

import { formatLongDate } from "@/lib/dates";

// recharts is most of the weight of the app. It downloads apart, and only for
// the pages that import this file.
const rechartsPromise = import("recharts");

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
const axisText = { fill: "var(--muted-foreground)" };

type Point = { date: string } & Record<string, number | string | null>;

export type RateLine = {
  key: string;
  label: string;
  color: string;
  /** Shows the line below when both have almost the same values. */
  dashed?: boolean;
};

export type RatePlotProps = {
  data: Point[];
  lines: RateLine[];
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
 * Line chart with a real time axis. A null value cuts the line, and a value
 * alone between two cuts shows as a dot.
 */
export function RatePlot({ data, lines, mark }: RatePlotProps) {
  const {
    CartesianGrid,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } = use(rechartsPromise);
  const points: (Point & { time: number })[] = data.map((point) => ({
    ...point,
    time: Date.parse(point.date),
  }));
  const first = points[0]?.time ?? 0;
  const last = points.at(-1)?.time ?? 0;
  const isLong = last - first > TWO_YEARS;

  return (
    <ResponsiveContainer>
      <LineChart
        data={points}
        // Its focusable svg cannot live inside role="img": the table is the way in.
        accessibilityLayer={false}
        margin={{ top: 24, right: 16, bottom: 0, left: 0 }}
      >
        <CartesianGrid vertical={false} stroke="var(--border)" />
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
          tick={axisText}
        />
        <YAxis
          domain={["auto", "auto"]}
          tickLine={false}
          axisLine={false}
          width={64}
          tick={axisText}
        />
        <Tooltip
          isAnimationActive={false}
          cursor={{ stroke: "var(--muted-foreground)" }}
          content={({ active, payload }) =>
            active && payload.length > 0 ? (
              <PointDetails point={payload[0].payload as Point} lines={lines} />
            ) : null
          }
        />
        {mark && (
          <ReferenceLine
            x={Date.parse(mark.date)}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            label={{ value: mark.label, position: "top", ...axisText }}
          />
        )}
        {lines.map(({ key, color, dashed }) => (
          <Line
            key={key}
            dataKey={key}
            stroke={color}
            strokeWidth={2}
            strokeDasharray={dashed ? "6 5" : undefined}
            dot={({ key: dotKey, cx, cy, index }) =>
              points[index - 1]?.[key] == null &&
              points[index + 1]?.[key] == null &&
              points[index][key] != null ? (
                <circle key={dotKey} cx={cx} cy={cy} r={4} fill={color} />
              ) : (
                <g key={dotKey} />
              )
            }
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

function PointDetails({
  point,
  lines,
}: {
  point: Point;
  lines: RatePlotProps["lines"];
}) {
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-popover-foreground shadow-md">
      <p className="text-muted-foreground">{formatLongDate(point.date)}</p>
      {lines.map(
        ({ key, label, color }) =>
          point[key] !== null && (
            <p key={key} className="mt-1 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-0.5 w-3 rounded-full"
                style={{ background: color }}
              />
              <span className="font-medium tabular-nums">
                {Number(point[key]).toFixed(4)}
              </span>
              <span className="text-muted-foreground">{label}</span>
            </p>
          ),
      )}
    </div>
  );
}
