// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MobileTopBar } from "@/features/map/components/mobile-top-bar";

vi.mock("@/features/map/components/search-field", () => ({
  SearchField: (p: { variant: string }) => <div>search:{p.variant}</div>,
}));
vi.mock("@/features/map/components/account-slot", () => ({
  AccountSlot: (p: { signInAriaLabel?: string }) => <div>account:{p.signInAriaLabel}</div>,
}));
vi.mock("@/components/foundations/locale-toggle", () => ({ LocaleToggle: () => <div>locale</div> }));
afterEach(cleanup);

describe("MobileTopBar", () => {
  it("holds the floating search pill, language toggle and account control", () => {
    const { container } = render(<MobileTopBar />);
    expect(screen.getByText("search:floating")).toBeTruthy();
    expect(screen.getByText("locale")).toBeTruthy();
    expect(screen.getByText("account:Sign in")).toBeTruthy();
    expect((container.firstChild as HTMLElement).className).toContain("sm:hidden");
  });
});
