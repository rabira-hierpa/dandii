import { statusLabel, statusStyle, type RouteClosureState } from "@/features/console/lib/route-status";
import { cx } from "@/utils/cx";

interface RouteStatusBadgeProps {
  closure: RouteClosureState;
  size?: "sm" | "md";
}

export function RouteStatusBadge({ closure, size = "md" }: Readonly<RouteStatusBadgeProps>) {
  return (
    <span
      className={cx(
        "shrink-0 rounded-full font-semibold",
        size === "sm" ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-0.5 text-[11px]",
      )}
      style={statusStyle(closure)}
    >
      {statusLabel(closure)}
    </span>
  );
}
