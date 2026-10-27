// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { RoutesLoadingNotice } from "./routes-loading-notice";

afterEach(cleanup);

describe("RoutesLoadingNotice", () => {
  it("is announced as a polite status", () => {
    render(<RoutesLoadingNotice />);
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Loading routes…");
    expect(status.getAttribute("aria-live")).toBe("polite");
  });
});
