import type { RouteDetailsFormValues } from "@/features/console/schemas/route-details.schema";
import type { RouteEditorDetail } from "@/features/console/types/console";
import type { RouteEditInput } from "@/actions/route-edit-schema";

/** Form defaults for a route. Overrides win over the feed values they shadow. */
export function defaultsFromDetail(detail: RouteEditorDetail): RouteDetailsFormValues {
  const override = detail.override;
  return {
    shortName: detail.shortName,
    longName: detail.longName,
    desc: override?.desc ?? "",
    url: override?.url ?? "",
    type: detail.type,
    color: detail.color ?? "",
    textColor: detail.textColor ?? "",
    operatorCode: detail.operatorCode ?? "",
    continuousPickup: override?.continuousPickup ?? null,
    continuousDropOff: override?.continuousDropOff ?? null,
  };
}

/** Blank means "clear the override" (null), which is not the same as "omit". */
function blankToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function hexOrNull(value: string): string | null {
  const trimmed = blankToNull(value);
  return trimmed === null ? null : trimmed.replace(/^#/, "");
}

export function toRouteEditInput(
  routeId: string,
  values: RouteDetailsFormValues,
): RouteEditInput {
  return {
    routeId,
    shortName: values.shortName,
    longName: values.longName,
    desc: blankToNull(values.desc),
    url: blankToNull(values.url),
    type: values.type,
    color: hexOrNull(values.color),
    textColor: hexOrNull(values.textColor),
    operatorCode: values.operatorCode === "" ? null : values.operatorCode,
    continuousPickup: values.continuousPickup,
    continuousDropOff: values.continuousDropOff,
  };
}
