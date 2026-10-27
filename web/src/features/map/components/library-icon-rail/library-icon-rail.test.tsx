// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LibraryIconRail } from "@/features/map/components/library-icon-rail";

afterEach(cleanup);

const props = { section: null, onSelect: vi.fn(), unseenCount: 0, signedIn: true };

describe("LibraryIconRail", () => {
  it("offers the three sections", () => {
    render(<LibraryIconRail {...props} />);
    for (const name of ["Saved routes", "Recent searches", "Fare submissions"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
  });

  it("selects a section on click and marks the active one", () => {
    const onSelect = vi.fn();
    render(<LibraryIconRail {...props} section="recent" onSelect={onSelect} />);
    expect(screen.getByRole("button", { name: "Recent searches" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Saved routes" }));
    expect(onSelect).toHaveBeenCalledWith("saved");
  });

  it("disables the account-only sections for a visitor, but not Recent", () => {
    render(<LibraryIconRail {...props} signedIn={false} />);
    expect((screen.getByRole("button", { name: "Saved routes" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Fare submissions" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Recent searches" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("badges unseen submissions, capped at 9+", () => {
    const { rerender } = render(<LibraryIconRail {...props} unseenCount={0} />);
    expect(screen.queryByText("0")).toBeNull();
    rerender(<LibraryIconRail {...props} unseenCount={4} />);
    expect(screen.getByText("4")).toBeTruthy();
    rerender(<LibraryIconRail {...props} unseenCount={25} />);
    expect(screen.getByText("9+")).toBeTruthy();
  });
});
