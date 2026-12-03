// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AgencyFilter } from "@/features/map/components/agency-filter";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { OPERATOR_CODES } from "@/lib/operators";

const filterAgency = vi.hoisted(() => vi.fn());
vi.mock("@/lib/gtag", () => ({ ga: { filterAgency } }));

beforeEach(() => {
  filterAgency.mockReset();
  useExploreStore.setState(useExploreStore.getInitialState());
});
afterEach(cleanup);

describe("AgencyFilter", () => {
  it("offers a chip for every agency", () => {
    render(<AgencyFilter />);
    expect(screen.getAllByRole("button")).toHaveLength(OPERATOR_CODES.length);
  });

  it("toggles the agency in the store and reports the new selection to analytics", () => {
    render(<AgencyFilter />);
    fireEvent.click(screen.getByRole("button", { name: /Sheger/ }));
    expect(useExploreStore.getState().operatorFilter).toEqual(["SHEGER"]);
    expect(filterAgency).toHaveBeenCalledWith("explore", ["SHEGER"]);

    fireEvent.click(screen.getByRole("button", { name: /Sheger/ }));
    expect(filterAgency).toHaveBeenLastCalledWith("explore", []);
  });
});
