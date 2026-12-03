// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RouteDetailsActions } from "./route-details-actions";

function setup(isPending = false) {
  const handlers = { onSave: vi.fn(), onDuplicate: vi.fn(), onDelete: vi.fn() };
  render(<RouteDetailsActions isPending={isPending} {...handlers} />);
  return handlers;
}

afterEach(cleanup);

describe("RouteDetailsActions", () => {
  it("saves and duplicates", () => {
    const h = setup();
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    fireEvent.click(screen.getByRole("button", { name: "Duplicate" }));
    expect(h.onSave).toHaveBeenCalledTimes(1);
    expect(h.onDuplicate).toHaveBeenCalledTimes(1);
  });

  it("asks for confirmation before deleting", () => {
    const h = setup();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(h.onDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Really delete" }));
    expect(h.onDelete).toHaveBeenCalledTimes(1);
  });

  it("lets the operator back out of a delete", () => {
    const h = setup();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Delete" })).toBeTruthy();
    expect(h.onDelete).not.toHaveBeenCalled();
  });

  it("disables the buttons while pending", () => {
    setup(true);
    for (const name of ["Saving…", "Duplicate", "Delete"]) {
      expect((screen.getByRole("button", { name }) as HTMLButtonElement).disabled).toBe(true);
    }
  });
});
