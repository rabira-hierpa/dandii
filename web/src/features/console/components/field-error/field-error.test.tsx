// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { FieldError } from "./field-error";

afterEach(cleanup);

describe("FieldError", () => {
  it("renders the message", () => {
    render(<FieldError message="Short name is required" />);
    expect(screen.getByText("Short name is required")).toBeTruthy();
  });

  it("renders nothing without one", () => {
    const { container } = render(<FieldError />);
    expect(container.firstChild).toBeNull();
  });
});
