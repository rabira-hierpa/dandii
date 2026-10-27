// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LibraryMenuButton } from "@/features/map/components/library-menu-button";

afterEach(cleanup);

describe("LibraryMenuButton", () => {
  it("offers to open the library when closed and to close it when open", () => {
    const { rerender } = render(<LibraryMenuButton open={false} onToggle={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Open library" }).getAttribute("aria-expanded")).toBe("false");
    rerender(<LibraryMenuButton open onToggle={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Close library" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("toggles on click", () => {
    const onToggle = vi.fn();
    render(<LibraryMenuButton open={false} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenCalled();
  });
});
