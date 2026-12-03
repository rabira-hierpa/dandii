// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SignInPrompt } from "@/features/map/components/sign-in-prompt";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
afterEach(cleanup);

describe("SignInPrompt", () => {
  it("links to sign-in and names what signing in unlocks", () => {
    const { container } = render(<SignInPrompt action="save routes" />);
    expect(screen.getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe("/sign-in");
    expect(container.textContent).toBe("Sign in to save routes.");
  });
});
