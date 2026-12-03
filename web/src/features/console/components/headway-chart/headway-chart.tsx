"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AXIS_STYLE,
  BAR_RADIUS,
  CHART_HEIGHT_PX,
  CURSOR_STYLE,
  GRID_COLOR,
  TOOLTIP_STYLE,
} from "@/features/console/lib/chart-style";
import type { HeadwayBucket } from "@/lib/analytics";

export function HeadwayChart({ data }: Readonly<{ data: HeadwayBucket[] }>) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT_PX}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="label" tick={AXIS_STYLE} interval={0} />
        <YAxis tick={AXIS_STYLE} />
        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={CURSOR_STYLE} />
        <Bar dataKey="routes" name="Routes" fill="#15803D" radius={BAR_RADIUS} />
      </BarChart>
    </ResponsiveContainer>
  );
}
