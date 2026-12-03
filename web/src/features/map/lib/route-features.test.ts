import { describe, expect, it } from "vitest";
import { selectedRouteFeaturesFromDetail } from "@/features/map/lib/route-features";
import type { RouteDetail } from "@/types/map";

const coords = [38.70, 38.71, 38.72, 38.73, 38.74].map((lon) => [lon, 9.0]);
const stops = coords.map(([lon, lat], i) => ({ id: `s${i}`, name: `S${i}`, lat, lon }));

function detail(closure: RouteDetail["closure"]): RouteDetail {
  return {
    id: "r1",
    geojson: { type: "LineString", coordinates: coords },
    closure,
    stops,
  } as RouteDetail;
}

const base = { reason: "x", note: null, startsAt: "", endsAt: "" };

describe("selectedRouteFeaturesFromDetail", () => {
  it("returns nothing when the route has no geometry", () => {
    expect(selectedRouteFeaturesFromDetail({ ...detail(null), geojson: null })).toEqual([]);
  });

  it("returns one open feature for a route with no closure", () => {
    const [f, ...rest] = selectedRouteFeaturesFromDetail(detail(null));
    expect(rest).toHaveLength(0);
    expect(f.properties).toEqual({ routeId: "r1", closed: false });
  });

  it("marks a whole-route closure as closed", () => {
    const features = selectedRouteFeaturesFromDetail(detail({ ...base, kind: "WHOLE_ROUTE" }));
    expect(features.map((f) => f.properties?.closed)).toEqual([true]);
  });

  it("splits a partial closure into open ends and a closed middle", () => {
    const features = selectedRouteFeaturesFromDetail(
      detail({ ...base, kind: "SEVERED", fromStopId: "s1", toStopId: "s3" }),
    );
    expect(features.map((f) => f.properties?.segment)).toEqual(["open", "open", "closed"]);
    const closed = features[2].geometry as GeoJSON.LineString;
    expect(closed.coordinates.map((c) => c[0])).toEqual([38.71, 38.72, 38.73]);
  });

  it("falls back to a fully closed route when the closure names unknown stops", () => {
    const features = selectedRouteFeaturesFromDetail(
      detail({ ...base, kind: "SEVERED", fromStopId: "nope", toStopId: "s3" }),
    );
    expect(features.map((f) => f.properties?.closed)).toEqual([true]);
  });
});
