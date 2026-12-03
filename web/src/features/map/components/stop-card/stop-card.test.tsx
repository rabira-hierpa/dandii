// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StopCard } from "@/features/map/components/stop-card";

const intl = vi.hoisted(() => ({ locale: "en" }));
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => intl.locale,
}));

afterEach(() => {
  cleanup();
  intl.locale = "en";
});

const stop = { id: "s1", name: "Piassa", nameAm: "ፒያሳ", lat: 9.0107, lon: 38.7578 };

describe("StopCard", () => {
  it("shows the stop name and its coordinates to five decimals", () => {
    render(<StopCard stop={stop} onDirections={vi.fn()} />);
    expect(screen.getByText("Piassa")).toBeTruthy();
    expect(screen.getByText("9.01070, 38.75780")).toBeTruthy();
  });

  it("shows the Amharic name to an Amharic reader", () => {
    intl.locale = "am";
    render(<StopCard stop={stop} onDirections={vi.fn()} />);
    expect(screen.getByText("ፒያሳ")).toBeTruthy();
  });

  it("asks for directions to this stop", () => {
    const onDirections = vi.fn();
    render(<StopCard stop={stop} onDirections={onDirections} />);
    fireEvent.click(screen.getByRole("button", { name: "directionsToHere" }));
    expect(onDirections).toHaveBeenCalledWith(stop);
  });
});
