// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SearchField } from "@/features/map/components/search-field";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

beforeEach(() => {
  useExploreStore.setState(useExploreStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
});
afterEach(cleanup);

describe("SearchField", () => {
  it("shows the query from the store", () => {
    useExploreStore.setState({ query: "bole" });
    render(<SearchField variant="panel" />);
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("bole");
  });

  it("types into the store, leaving a directly-opened detail", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    render(<SearchField variant="panel" />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "megen" } });
    expect(useExploreStore.getState().query).toBe("megen");
    expect(useMapStore.getState().selectedRouteId).toBeNull();
  });

  it("uses the desktop placeholder in the panel and the short one on the mobile pill", () => {
    const { unmount } = render(<SearchField variant="panel" />);
    expect(screen.getByPlaceholderText("searchPlaceholder")).toBeTruthy();
    unmount();
    render(<SearchField variant="floating" />);
    expect(screen.getByPlaceholderText("searchPlaceholderMobile")).toBeTruthy();
  });

  it("the mobile pill returns to Explore and raises the sheet on focus", () => {
    useExploreStore.getState().setTab("directions");
    useMapStore.getState().setSheetSnap("collapsed");
    render(<SearchField variant="floating" />);
    fireEvent.focus(screen.getByRole("textbox"));
    expect(useExploreStore.getState().tab).toBe("explore");
    expect(useMapStore.getState().sheetSnap).toBe("half");
  });

  it("the desktop field does not touch the sheet on focus", () => {
    useMapStore.getState().setSheetSnap("collapsed");
    render(<SearchField variant="panel" />);
    fireEvent.focus(screen.getByRole("textbox"));
    expect(useMapStore.getState().sheetSnap).toBe("collapsed");
  });
});
