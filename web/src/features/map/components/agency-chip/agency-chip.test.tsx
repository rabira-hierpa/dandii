// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AgencyChip } from "@/features/map/components/agency-chip";

afterEach(cleanup);

describe("AgencyChip", () => {
  it("shows the agency's short name and reflects whether it is on", () => {
    const { rerender } = render(<AgencyChip code="SHEGER" active={false} onToggle={vi.fn()} />);
    expect(screen.getByRole("button", { name: /Sheger/ }).getAttribute("aria-pressed")).toBe("false");
    rerender(<AgencyChip code="SHEGER" active onToggle={vi.fn()} />);
    expect(screen.getByRole("button", { name: /Sheger/ }).getAttribute("aria-pressed")).toBe("true");
  });

  it("reports which agency was toggled", () => {
    const onToggle = vi.fn();
    render(<AgencyChip code="ANBESSA" active={false} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenCalledWith("ANBESSA");
  });

  it("shows a count only when one is given, including zero", () => {
    const { rerender } = render(<AgencyChip code="LRT" active={false} onToggle={vi.fn()} />);
    expect(screen.getByRole("button").textContent).toBe("Addis LRT");
    rerender(<AgencyChip code="LRT" active={false} count={0} onToggle={vi.fn()} />);
    expect(screen.getByRole("button").textContent).toBe("Addis LRT0");
  });
});
