// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { AccountSlot } from "@/features/map/components/account-slot";
import { renderWithMapView } from "@/features/map/test/render-with-map-view";
import type { AccountData } from "@/lib/account";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
vi.mock("@/features/map/components/account-menu", () => ({
  AccountMenu: (props: { user: { name: string }; unseenCount: number }) => (
    <div>menu:{props.user.name}:{props.unseenCount}</div>
  ),
}));

afterEach(cleanup);

const user = { name: "Sara", email: "s@x.com", hasConsoleAccess: false };

describe("AccountSlot", () => {
  it("offers sign-in to a visitor, styled by the caller", () => {
    renderWithMapView(<AccountSlot signInClassName="pill" signInAriaLabel="Sign in" />);
    const link = screen.getByRole("link", { name: "Sign in" });
    expect(link.getAttribute("href")).toBe("/sign-in");
    expect(link.className).toContain("pill");
  });

  it("shows the account menu with the unseen count for a signed-in user", () => {
    renderWithMapView(<AccountSlot signInClassName="pill" />, {
      user,
      account: { unseenCount: 3 } as AccountData,
    });
    expect(screen.getByText("menu:Sara:3")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("falls back to sign-in while the account data is missing", () => {
    renderWithMapView(<AccountSlot signInClassName="pill" />, { user, account: null });
    expect(screen.getByRole("link")).toBeTruthy();
  });
});
