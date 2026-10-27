"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AXIS_STYLE,
  CHART_HEIGHT_PX,
  CURSOR_STYLE,
  GRID_COLOR,
  LEGEND_STYLE,
  TOOLTIP_STYLE,
} from "@/features/console/lib/chart-style";
import type { ClosureDay } from "@/lib/analytics";

const CLOSURE_COLORS: Record<string, string> = {
  PUBLIC_HOLIDAY: "#1D4ED8",
  MAINTENANCE: "#D97706",
  POLITICAL_EVENT: "#B91C1C",
  OTHER: "#6B7280",
};

const CLOSURE_LABELS: Record<string, string> = {
  PUBLIC_HOLIDAY: "Public holiday",
  MAINTENANCE: "Maintenance",
  POLITICAL_EVENT: "Political event",
  OTHER: "Other",
};

/** X-axis shows MM-DD; the year is implied by the window. */
const MONTH_DAY_START = 5;
const LABEL_EVERY_N_DAYS = 13;
const MIN_TICK_GAP_PX = 16;

export function ClosuresChart({ data }: Readonly<{ data: ClosureDay[] }>) {
  const rows = data.map((d) => ({ ...d, label: d.date.slice(MONTH_DAY_START) }));
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT_PX}>
      <BarChart data={rows} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="label" tick={AXIS_STYLE} interval={LABEL_EVERY_N_DAYS} minTickGap={MIN_TICK_GAP_PX} />
        <YAxis tick={AXIS_STYLE} allowDecimals={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={CURSOR_STYLE} />
        <Legend wrapperStyle={LEGEND_STYLE} />
        {Object.entries(CLOSURE_COLORS).map(([reason, color]) => (
          <Bar key={reason} dataKey={reason} name={CLOSURE_LABELS[reason]} stackId="closures" fill={color} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
