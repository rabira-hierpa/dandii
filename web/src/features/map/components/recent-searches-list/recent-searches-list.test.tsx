// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RecentSearchesList } from "@/features/map/components/recent-searches-list";

const clearRecentSearches = vi.hoisted(() => vi.fn());
vi.mock("@/lib/recent-searches", () => ({ clearRecentSearches }));
afterEach(() => {
  cleanup();
  clearRecentSearches.mockReset();
});

const recents = [
  { q: "bole", at: 2 },
  { q: "piassa", at: 1 },
];

describe("RecentSearchesList", () => {
  it("shows an empty message and no Clear button without history", () => {
    render(<RecentSearchesList recents={[]} onSelectRecent={vi.fn()} />);
    expect(screen.getByText("Searches you run show up here.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("re-runs a past search on click", () => {
    const onSelectRecent = vi.fn();
    render(<RecentSearchesList recents={recents} onSelectRecent={onSelectRecent} />);
    fireEvent.click(screen.getByText("piassa"));
    expect(onSelectRecent).toHaveBeenCalledWith("piassa");
  });

  it("clears the history", () => {
    render(<RecentSearchesList recents={recents} onSelectRecent={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(clearRecentSearches).toHaveBeenCalled();
  });
});
