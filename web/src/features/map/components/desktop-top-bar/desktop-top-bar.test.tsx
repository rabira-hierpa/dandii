// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { DesktopTopBar } from "@/features/map/components/desktop-top-bar";

vi.mock("@/features/map/components/account-slot", () => ({ AccountSlot: () => <div>account</div> }));
vi.mock("@/components/foundations/locale-toggle", () => ({ LocaleToggle: () => <div>locale</div> }));
afterEach(cleanup);

describe("DesktopTopBar", () => {
  it("holds the language toggle and account control, and hides on mobile", () => {
    const { container } = render(<DesktopTopBar />);
    expect(screen.getByText("locale")).toBeTruthy();
    expect(screen.getByText("account")).toBeTruthy();
    expect((container.firstChild as HTMLElement).className).toContain("max-sm:hidden");
  });
});
