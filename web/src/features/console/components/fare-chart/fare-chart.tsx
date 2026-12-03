"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  shortOperatorName,
} from "@/features/console/lib/chart-style";
import type { NetworkAnalytics } from "@/lib/analytics";

export function FareChart({ data }: Readonly<{ data: NetworkAnalytics["fareByOperator"] }>) {
  const rows = data.map((op) => ({
    name: shortOperatorName(op.name),
    "Avg fare (ETB)": op.avgFareEtb,
    color: op.color,
  }));
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT_PX}>
      <BarChart data={rows} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="name" tick={AXIS_STYLE} interval={0} />
        <YAxis tick={AXIS_STYLE} />
        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={CURSOR_STYLE} />
        <Bar dataKey="Avg fare (ETB)" radius={BAR_RADIUS}>
          {rows.map((row) => (
            <Cell key={row.name} fill={row.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
