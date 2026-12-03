// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DirectionsEndpoints } from "@/features/map/components/directions-endpoints";
import { useDirectionsStore } from "@/features/map/stores/directions-store";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/features/map/components/endpoint-input", () => ({
  EndpointInput: (p: { placeholder: string; value: { name: string } | null; onSelect: (s: null) => void }) => (
    <div>
      <span>{p.placeholder}:{p.value?.name ?? "empty"}</span>
      <button onClick={() => p.onSelect(null)}>clear:{p.placeholder}</button>
    </div>
  ),
}));

const a = { id: "a", name: "Alpha", lat: 0, lon: 0 };
const b = { id: "b", name: "Beta", lat: 0, lon: 0 };

beforeEach(() => useDirectionsStore.setState(useDirectionsStore.getInitialState()));
afterEach(cleanup);

describe("DirectionsEndpoints", () => {
  it("shows the chosen start and destination", () => {
    useDirectionsStore.setState({ from: a, to: b });
    render(<DirectionsEndpoints />);
    expect(screen.getByText("chooseStart:Alpha")).toBeTruthy();
    expect(screen.getByText("chooseDestination:Beta")).toBeTruthy();
  });

  it("swaps start and destination", () => {
    useDirectionsStore.setState({ from: a, to: b });
    render(<DirectionsEndpoints />);
    fireEvent.click(screen.getByRole("button", { name: "swap" }));
    expect(useDirectionsStore.getState()).toMatchObject({ from: b, to: a });
  });

  it("clears only the endpoint that was cleared", () => {
    useDirectionsStore.setState({ from: a, to: b });
    render(<DirectionsEndpoints />);
    fireEvent.click(screen.getByText("clear:chooseStart"));
    expect(useDirectionsStore.getState()).toMatchObject({ from: null, to: b });
  });
});
