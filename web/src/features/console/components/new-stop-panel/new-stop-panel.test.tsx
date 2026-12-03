// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useStopPlacementStore } from "@/features/console/stores/stop-placement-store";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

const { NewStopPanel } = await import("./new-stop-panel");

const open = () => fireEvent.click(screen.getByRole("button", { name: "createStop" }));

beforeEach(() => useStopPlacementStore.getState().reset());
afterEach(cleanup);

describe("NewStopPanel", () => {
  it("starts as a single button and opens the form", () => {
    render(<NewStopPanel isPending={false} onCreate={vi.fn()} />);
    expect(screen.queryByPlaceholderText("stopName")).toBeNull();
    open();
    expect(screen.getByPlaceholderText("stopName")).toBeTruthy();
  });

  it("needs a name before it can create", () => {
    render(<NewStopPanel isPending={false} onCreate={vi.fn()} />);
    open();
    const create = screen.getByRole("button", { name: "create" }) as HTMLButtonElement;
    expect(create.disabled).toBe(true);
    fireEvent.change(screen.getByPlaceholderText("stopName"), { target: { value: "Bole" } });
    expect(create.disabled).toBe(false);
  });

  it("hands the name and coordinate text to onCreate, then closes on success", () => {
    const onCreate = vi.fn();
    render(<NewStopPanel isPending={false} onCreate={onCreate} />);
    open();
    fireEvent.change(screen.getByPlaceholderText("stopName"), { target: { value: "Bole" } });
    fireEvent.change(screen.getByPlaceholderText("latitude"), { target: { value: "9.01" } });
    fireEvent.change(screen.getByPlaceholderText("longitude"), { target: { value: "38.75" } });
    fireEvent.click(screen.getByRole("button", { name: "create" }));
    expect(onCreate).toHaveBeenCalledWith({ name: "Bole", latText: "9.01", lonText: "38.75" }, expect.any(Function));

    // Still open until the server confirms.
    expect(screen.getByPlaceholderText("stopName")).toBeTruthy();
    act(() => (onCreate.mock.calls[0]?.[1] as () => void)());
    expect(screen.queryByPlaceholderText("stopName")).toBeNull();
    expect(useStopPlacementStore.getState().latText).toBe("");
  });

  it("toggles map placement and shows the picked-position hint", () => {
    render(<NewStopPanel isPending={false} onCreate={vi.fn()} />);
    open();
    fireEvent.click(screen.getByRole("button", { name: "pickOnMap" }));
    expect(useStopPlacementStore.getState().placing).toBe(true);
    expect(screen.getByRole("button", { name: "pickingHint" }).getAttribute("aria-pressed")).toBe("true");
    act(() => useStopPlacementStore.getState().pick({ lat: 9.01, lon: 38.75 }));
    expect(screen.getByText("positionSet")).toBeTruthy();
  });

  it("cancel closes the form and drops the placement draft", () => {
    render(<NewStopPanel isPending={false} onCreate={vi.fn()} />);
    open();
    act(() => useStopPlacementStore.getState().setLatText("9"));
    fireEvent.click(screen.getByRole("button", { name: "cancel" }));
    expect(screen.queryByPlaceholderText("stopName")).toBeNull();
    expect(useStopPlacementStore.getState().latText).toBe("");
  });

  it("disables create while a request is pending", () => {
    render(<NewStopPanel isPending onCreate={vi.fn()} />);
    open();
    fireEvent.change(screen.getByPlaceholderText("stopName"), { target: { value: "Bole" } });
    expect((screen.getByRole("button", { name: "creating" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
