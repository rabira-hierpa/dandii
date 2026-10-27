export const AXIS_STYLE = { fontSize: 11, fill: "#5C6B5E" };
export const GRID_COLOR = "#EEF1EA";
export const CHART_HEIGHT_PX = 260;

export const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: "1px solid #E2E6DE",
  fontSize: 12.5,
  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
};

export const LEGEND_STYLE = { fontSize: 12 };
export const CURSOR_STYLE = { fill: "#F4F5F2" };
export const BAR_RADIUS: [number, number, number, number] = [4, 4, 0, 0];

/** Operator names are long for an axis label; drop the corporate suffix. */
export function shortOperatorName(name: string): string {
  return name.replace(" Associations", "").replace(" Mass Transport", "");
}
