// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { SelectionDetail } from "@/features/map/components/selection-detail";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { renderWithMapView } from "@/features/map/test/render-with-map-view";
import type { RouteDetail } from "@/types/map";

vi.mock("next-intl", () => ({ useTranslations: () => (k: string) => k, useLocale: () => "en" }));
vi.mock("@/features/map/components/route-sheet", () => ({
  RouteSheet: (props: { detail: RouteDetail; isSaved: boolean; signedIn: boolean; onToggleSave: () => void }) => (
    <div>
      <span>sheet:{props.detail.id}</span>
      <span>saved:{String(props.isSaved)}</span>
      <span>signedIn:{String(props.signedIn)}</span>
      <button onClick={props.onToggleSave}>save</button>
    </div>
  ),
}));

const detail = { id: "r1", shortName: "A1" } as RouteDetail;
const stop = { id: "s1", name: "Bole", lat: 9, lon: 38.7 };

beforeEach(() => useExploreStore.setState(useExploreStore.getInitialState()));
afterEach(cleanup);

describe("SelectionDetail", () => {
  it("renders nothing when nothing is open", () => {
    const { container } = renderWithMapView(<SelectionDetail />);
    expect(container.firstChild).toBeNull();
  });

  it("shows the route sheet with the visitor's saved state and wires saving", () => {
    const { value } = renderWithMapView(<SelectionDetail />, {
      detail,
      signedIn: true,
      isSaved: (id) => id === "r1",
    });
    expect(screen.getByText("sheet:r1")).toBeTruthy();
    expect(screen.getByText("saved:true")).toBeTruthy();
    expect(screen.getByText("signedIn:true")).toBeTruthy();
    fireEvent.click(screen.getByText("save"));
    expect(value.toggleSave).toHaveBeenCalledWith("r1");
  });

  it("shows the stop card when only a stop is open, and routes its button to directions", () => {
    useExploreStore.setState({ selectedStop: stop });
    const { value } = renderWithMapView(<SelectionDetail />);
    expect(screen.getByText("Bole")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "directionsToHere" }));
    expect(value.actions.openDirectionsTo).toHaveBeenCalledWith(stop);
  });

  it("prefers the route over a stop when both exist", () => {
    useExploreStore.setState({ selectedStop: stop });
    renderWithMapView(<SelectionDetail />, { detail });
    expect(screen.getByText("sheet:r1")).toBeTruthy();
    expect(screen.queryByText("directionsToHere")).toBeNull();
  });
});
