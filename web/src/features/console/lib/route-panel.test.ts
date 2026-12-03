import { describe, expect, it } from "vitest";
import { PANEL_ROUTE_LIMIT, panelRoutesFor } from "@/features/console/lib/route-panel";
import type { NetworkRoute } from "@/features/console/types/network";
import type { OperatorCode } from "@/lib/operators";

const CLOSURE: NetworkRoute["closure"] = {
  id: "c",
  reason: "MAINTENANCE",
  note: null,
  endsAt: "2026-01-01",
  kind: "WHOLE_ROUTE",
  fromStopId: null,
  toStopId: null,
};

function route(id: string, extra: Partial<NetworkRoute> = {}): NetworkRoute {
  return { id, shortName: id, longName: `Line ${id}`, operatorCode: null, closure: null, ...extra };
}

const all = () => true;

describe("panelRoutesFor", () => {
  it("lists only closed routes when there is no search text", () => {
    const routes = [route("a"), route("b", { closure: CLOSURE })];
    expect(panelRoutesFor(routes, "  ", all).map((r) => r.id)).toEqual(["b"]);
  });

  it("matches short and long names case-insensitively, open or closed", () => {
    const routes = [route("A1"), route("B2", { longName: "Bole Airport" })];
    expect(panelRoutesFor(routes, "a1", all).map((r) => r.id)).toEqual(["A1"]);
    expect(panelRoutesFor(routes, "AIRPORT", all).map((r) => r.id)).toEqual(["B2"]);
  });

  it("drops routes of hidden agencies", () => {
    const hidden = (code: OperatorCode | null) => code !== "ANBESSA";
    const routes = [
      route("a", { operatorCode: "ANBESSA", closure: CLOSURE }),
      route("b", { closure: CLOSURE }),
    ];
    expect(panelRoutesFor(routes, "", hidden).map((r) => r.id)).toEqual(["b"]);
  });

  it("caps the list", () => {
    const routes = Array.from({ length: PANEL_ROUTE_LIMIT + 5 }, (_, i) => route(`r${i}`));
    expect(panelRoutesFor(routes, "r", all)).toHaveLength(PANEL_ROUTE_LIMIT);
  });
});
