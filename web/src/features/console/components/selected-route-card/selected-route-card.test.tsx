// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteEditorDetail } from "@/features/console/types/console";
import type { NetworkRoute } from "@/features/console/types/network";

vi.mock("@/features/console/components/route-tabs", () => ({
  RouteTabs: (props: { stopCount: number | null; tripCount: number | null }) => (
    <div>{`tabs stops=${props.stopCount} trips=${props.tripCount}`}</div>
  ),
}));
vi.mock("@/features/console/components/route-tab-body", () => ({
  RouteTabBody: () => <div>tab body</div>,
}));

const { SelectedRouteCard } = await import("./selected-route-card");

const ROUTE: NetworkRoute = {
  id: "r1",
  shortName: "A24",
  longName: "Mexico ↔ Megenagna",
  operatorCode: null,
  closure: null,
};

const DETAIL = {
  stopsByDirection: { 0: [{}, {}, {}] },
  directions: [{ tripCount: 4 }, { tripCount: 6 }],
} as unknown as RouteEditorDetail;

const renderCard = () =>
  render(<SelectedRouteCard route={ROUTE} isMaintainer canDraw onChanged={vi.fn()} />);

beforeEach(() => useRouteEditorStore.getState().resetForRoute());
afterEach(cleanup);

describe("SelectedRouteCard", () => {
  it("shows the route name and status, with unknown counts while loading", () => {
    renderCard();
    expect(screen.getByText("Mexico ↔ Megenagna")).toBeTruthy();
    expect(screen.getByText("Open")).toBeTruthy();
    expect(screen.getByText("tabs stops=null trips=null")).toBeTruthy();
    expect(screen.getByText("tab body")).toBeTruthy();
  });

  it("passes the stop count of direction 0 and the trip total to the tabs", () => {
    useRouteEditorStore.getState().setDetail(DETAIL);
    renderCard();
    expect(screen.getByText("tabs stops=3 trips=10")).toBeTruthy();
  });

  it("shows editor feedback banners", () => {
    useRouteEditorStore.getState().setFeedback({ kind: "error", message: "Save failed" });
    renderCard();
    expect(screen.getByText("Save failed")).toBeTruthy();
  });
});
