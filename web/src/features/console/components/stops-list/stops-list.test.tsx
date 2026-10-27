// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { RouteStopRow } from "@/features/console/types/console";

// The real row pulls in dnd-kit's sortable hooks. This test is about the list's
// own edit state, so the row is a plain stand-in exposing the same callbacks.
vi.mock("@/features/console/components/sortable-stop-row", () => ({
  SortableStopRow: (props: {
    stop: RouteStopRow;
    position: number;
    editing: boolean;
    draftName: string;
    draftNameAm: string;
    disabled: boolean;
    onDraftChange: (v: string) => void;
    onDraftAmChange: (v: string) => void;
    onStartEdit: () => void;
    onCommitEdit: () => void;
    onCancelEdit: () => void;
    onDelete: () => void;
    onFocusOnMap: () => void;
  }) => (
    <li>
      <span>{`${props.position}. ${props.stop.name}`}</span>
      {props.editing && <output data-testid={`draft-${props.stop.id}`}>{`${props.draftName}|${props.draftNameAm}`}</output>}
      <button onClick={props.onStartEdit}>{`edit ${props.stop.id}`}</button>
      <button onClick={() => props.onDraftChange("New name")}>{`name ${props.stop.id}`}</button>
      <button onClick={() => props.onDraftAmChange("አዲስ")}>{`am ${props.stop.id}`}</button>
      <button onClick={props.onCommitEdit}>{`commit ${props.stop.id}`}</button>
      <button onClick={props.onCancelEdit}>{`cancel ${props.stop.id}`}</button>
      <button onClick={props.onDelete}>{`delete ${props.stop.id}`}</button>
      <button onClick={props.onFocusOnMap}>{`focus ${props.stop.id}`}</button>
    </li>
  ),
}));

const { StopsList } = await import("./stops-list");

const stop = (id: string, name: string, nameAm: string | null = null) =>
  ({ id, name, nameAm, lat: 9, lon: 38 }) as RouteStopRow;
const STOPS = [stop("a", "Mexico", "ሜክሲኮ"), stop("b", "Bole")];

function setup(stops = STOPS) {
  const handlers = {
    onDragEnd: vi.fn(),
    onRename: vi.fn(),
    onDelete: vi.fn(),
    onFocusOnMap: vi.fn(),
  };
  render(<StopsList stops={stops} disabled={false} {...handlers} />);
  return handlers;
}

afterEach(cleanup);

describe("StopsList", () => {
  it("numbers the stops and shows the reorder hint only with more than one", () => {
    setup();
    expect(screen.getByText("1. Mexico")).toBeTruthy();
    expect(screen.getByText("2. Bole")).toBeTruthy();
    expect(screen.getByText(/Drag the handle to reorder/)).toBeTruthy();
    cleanup();
    setup([stop("a", "Mexico")]);
    expect(screen.queryByText(/Drag the handle to reorder/)).toBeNull();
  });

  it("says so when the direction has no stops", () => {
    setup([]);
    expect(screen.getByText("No stops on this direction.")).toBeTruthy();
  });

  it("opens an edit draft seeded from the stop, on that row only", () => {
    setup();
    fireEvent.click(screen.getByText("edit a"));
    expect(screen.getByTestId("draft-a").textContent).toBe("Mexico|ሜክሲኮ");
    expect(screen.queryByTestId("draft-b")).toBeNull();
  });

  it("starts a stop without an Amharic name from an empty draft", () => {
    setup();
    fireEvent.click(screen.getByText("edit b"));
    expect(screen.getByTestId("draft-b").textContent).toBe("Bole|");
  });

  it("commits the edited draft, and only closes when told it is done", () => {
    const h = setup();
    fireEvent.click(screen.getByText("edit a"));
    fireEvent.click(screen.getByText("name a"));
    fireEvent.click(screen.getByText("am a"));
    fireEvent.click(screen.getByText("commit a"));
    expect(h.onRename).toHaveBeenCalledWith(STOPS[0], { id: "a", name: "New name", nameAm: "አዲስ" }, expect.any(Function));
    // Still editing until the save reports back.
    expect(screen.getByTestId("draft-a")).toBeTruthy();
    act(() => (h.onRename.mock.calls[0]?.[2] as () => void)());
    expect(screen.queryByTestId("draft-a")).toBeNull();
  });

  it("cancelling drops the draft", () => {
    setup();
    fireEvent.click(screen.getByText("edit a"));
    fireEvent.click(screen.getByText("cancel a"));
    expect(screen.queryByTestId("draft-a")).toBeNull();
  });

  it("forwards delete and focus-on-map for the right stop", () => {
    const h = setup();
    fireEvent.click(screen.getByText("delete b"));
    fireEvent.click(screen.getByText("focus a"));
    expect(h.onDelete).toHaveBeenCalledWith(STOPS[1]);
    expect(h.onFocusOnMap).toHaveBeenCalledWith(STOPS[0]);
  });
});
