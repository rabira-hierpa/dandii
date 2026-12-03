import { describe, expect, it } from "vitest";
import { defaultsFromDetail, toRouteEditInput } from "@/features/console/lib/route-details-form";
import { routeDetailsFormSchema, type RouteDetailsFormValues } from "@/features/console/schemas/route-details.schema";
import type { RouteEditorDetail } from "@/features/console/types/console";

const detail = (overrides: Record<string, unknown> = {}) =>
  ({
    id: "r1",
    shortName: "A1",
    longName: "Mexico ↔ Bole",
    type: 3,
    color: null,
    textColor: null,
    operatorCode: null,
    override: null,
    ...overrides,
  }) as unknown as RouteEditorDetail;

const values = (overrides: Partial<RouteDetailsFormValues> = {}): RouteDetailsFormValues => ({
  shortName: "A1",
  longName: "Mexico ↔ Bole",
  desc: "",
  url: "",
  type: 3,
  color: "",
  textColor: "",
  operatorCode: "",
  continuousPickup: null,
  continuousDropOff: null,
  ...overrides,
});

describe("defaultsFromDetail", () => {
  it("turns missing values into empty strings and nulls", () => {
    expect(defaultsFromDetail(detail())).toEqual(values());
  });

  it("carries colours, operator and override fields over", () => {
    const d = detail({
      color: "D97706",
      textColor: "FFFFFF",
      operatorCode: "ANBESSA",
      override: { desc: "Express", url: "https://x.et", continuousPickup: 0, continuousDropOff: 3 },
    });
    expect(defaultsFromDetail(d)).toMatchObject({
      color: "D97706",
      textColor: "FFFFFF",
      operatorCode: "ANBESSA",
      desc: "Express",
      url: "https://x.et",
      continuousPickup: 0,
      continuousDropOff: 3,
    });
  });
});

describe("toRouteEditInput", () => {
  it("clears blank optional fields with null rather than omitting them", () => {
    const input = toRouteEditInput("r1", values({ desc: "  ", url: "", color: "", operatorCode: "" }));
    expect(input).toMatchObject({ routeId: "r1", desc: null, url: null, color: null, textColor: null, operatorCode: null });
  });

  it("trims text and strips the # from colours", () => {
    const input = toRouteEditInput("r1", values({ desc: " Express ", url: " https://x.et ", color: " #D97706 ", textColor: "#ffffff" }));
    expect(input).toMatchObject({ desc: "Express", url: "https://x.et", color: "D97706", textColor: "ffffff" });
  });

  it("passes the operator and flag-stop values through", () => {
    const input = toRouteEditInput("r1", values({ operatorCode: "ANBESSA", continuousPickup: 2, continuousDropOff: 0 }));
    expect(input).toMatchObject({ operatorCode: "ANBESSA", continuousPickup: 2, continuousDropOff: 0 });
  });
});

describe("routeDetailsFormSchema", () => {
  it("accepts a plain route", () => {
    expect(routeDetailsFormSchema.safeParse(values()).success).toBe(true);
  });

  it("requires both names", () => {
    const result = routeDetailsFormSchema.safeParse(values({ shortName: "  ", longName: "" }));
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((i) => i.path[0]);
    expect(fields).toContain("shortName");
    expect(fields).toContain("longName");
  });

  it("accepts hex with or without # and rejects anything else", () => {
    expect(routeDetailsFormSchema.safeParse(values({ color: "#D97706" })).success).toBe(true);
    expect(routeDetailsFormSchema.safeParse(values({ color: "D97706" })).success).toBe(true);
    expect(routeDetailsFormSchema.safeParse(values({ color: "red" })).success).toBe(false);
    expect(routeDetailsFormSchema.safeParse(values({ textColor: "FFF" })).success).toBe(false);
  });

  it("accepts an empty or full URL only", () => {
    expect(routeDetailsFormSchema.safeParse(values({ url: "https://x.et/route" })).success).toBe(true);
    expect(routeDetailsFormSchema.safeParse(values({ url: "x.et" })).success).toBe(false);
  });

  it("limits the flag-stop codes to 0-3 or unset", () => {
    expect(routeDetailsFormSchema.safeParse(values({ continuousPickup: 4 })).success).toBe(false);
    expect(routeDetailsFormSchema.safeParse(values({ continuousPickup: 3 })).success).toBe(true);
  });
});
