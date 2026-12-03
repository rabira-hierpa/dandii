// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DirectionsActions } from "@/features/map/components/directions-actions";
import { useDirectionsStore } from "@/features/map/stores/directions-store";

const locateStart = vi.hoisted(() => vi.fn());
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/features/map/hooks/use-locate-start", () => ({ useLocateStart: () => locateStart }));

const stop = { id: "s", name: "S", lat: 0, lon: 0 };

beforeEach(() => {
  locateStart.mockReset();
  useDirectionsStore.setState(useDirectionsStore.getInitialState());
});
afterEach(cleanup);

describe("DirectionsActions", () => {
  it("cannot plan until both a start and a destination are chosen", () => {
    const { rerender } = render(<DirectionsActions loading={false} onPlan={vi.fn()} />);
    const plan = () => screen.getByRole("button", { name: "getDirections" }) as HTMLButtonElement;
    expect(plan().disabled).toBe(true);

    useDirectionsStore.setState({ from: stop });
    rerender(<DirectionsActions loading={false} onPlan={vi.fn()} />);
    expect(plan().disabled).toBe(true);

    useDirectionsStore.setState({ to: stop });
    rerender(<DirectionsActions loading={false} onPlan={vi.fn()} />);
    expect(plan().disabled).toBe(false);
  });

  it("plans on click", () => {
    useDirectionsStore.setState({ from: stop, to: stop });
    const onPlan = vi.fn();
    render(<DirectionsActions loading={false} onPlan={onPlan} />);
    fireEvent.click(screen.getByRole("button", { name: "getDirections" }));
    expect(onPlan).toHaveBeenCalled();
  });

  it("shows progress and blocks a second request while planning", () => {
    useDirectionsStore.setState({ from: stop, to: stop });
    render(<DirectionsActions loading onPlan={vi.fn()} />);
    expect((screen.getByRole("button", { name: "planning" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("locates the user on demand", () => {
    render(<DirectionsActions loading={false} onPlan={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "useMyLocation" }));
    expect(locateStart).toHaveBeenCalled();
  });
});
