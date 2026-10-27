// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LibraryPanel } from "@/features/map/components/library-panel";
import type { AccountData } from "@/lib/account";

vi.mock("@/features/map/components/saved-routes-list", () => ({
  SavedRoutesList: (p: { routes: unknown[] }) => <div>saved:{p.routes.length}</div>,
}));
vi.mock("@/features/map/components/recent-searches-list", () => ({
  RecentSearchesList: (p: { recents: unknown[] }) => <div>recent:{p.recents.length}</div>,
}));
vi.mock("@/features/map/components/fare-submissions-list", () => ({
  FareSubmissionsList: (p: { submissions: unknown[] }) => <div>submissions:{p.submissions.length}</div>,
}));
vi.mock("@/features/map/components/sign-in-prompt", () => ({
  SignInPrompt: (p: { action: string }) => <div>signin:{p.action}</div>,
}));
afterEach(cleanup);

const account = { savedRoutes: [{}, {}], submissions: [{}] } as unknown as AccountData;
const base = { account, recents: [{ q: "a", at: 1 }], onSelectRoute: vi.fn(), onSelectRecent: vi.fn(), signedIn: true };

describe("LibraryPanel", () => {
  it("shows the saved list for a signed-in user", () => {
    render(<LibraryPanel {...base} section="saved" />);
    expect(screen.getByText("saved:2")).toBeTruthy();
  });

  it("asks a visitor to sign in to save routes", () => {
    render(<LibraryPanel {...base} section="saved" signedIn={false} />);
    expect(screen.getByText("signin:save routes")).toBeTruthy();
  });

  it("shows recent searches to everyone, signed in or not", () => {
    render(<LibraryPanel {...base} section="recent" signedIn={false} />);
    expect(screen.getByText("recent:1")).toBeTruthy();
  });

  it("shows submissions for a signed-in user and a prompt otherwise", () => {
    const { rerender } = render(<LibraryPanel {...base} section="submissions" />);
    expect(screen.getByText("submissions:1")).toBeTruthy();
    rerender(<LibraryPanel {...base} section="submissions" signedIn={false} />);
    expect(screen.getByText("signin:track fare edits")).toBeTruthy();
  });

  it("treats a missing account as empty lists", () => {
    render(<LibraryPanel {...base} account={null} section="saved" />);
    expect(screen.getByText("saved:0")).toBeTruthy();
  });
});
