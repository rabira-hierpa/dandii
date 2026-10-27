"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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
  LEGEND_STYLE,
  TOOLTIP_STYLE,
  shortOperatorName,
} from "@/features/console/lib/chart-style";
import type { OperatorStats } from "@/lib/analytics";

export function OperatorRoutesChart({ data }: Readonly<{ data: OperatorStats[] }>) {
  const rows = data.map((op) => ({
    name: shortOperatorName(op.name),
    Routes: op.routes,
    "Network km": op.networkKm,
    color: op.color,
  }));
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT_PX}>
      <BarChart data={rows} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="name" tick={AXIS_STYLE} interval={0} />
        <YAxis tick={AXIS_STYLE} />
        <Tooltip contentStyle={TOOLTIP_STYLE} cursor={CURSOR_STYLE} />
        <Legend wrapperStyle={LEGEND_STYLE} />
        <Bar dataKey="Routes" radius={BAR_RADIUS}>
          {rows.map((row) => (
            <Cell key={row.name} fill={row.color} />
          ))}
        </Bar>
        <Bar dataKey="Network km" fill="#9AA69C" radius={BAR_RADIUS} />
      </BarChart>
    </ResponsiveContainer>
  );
}
