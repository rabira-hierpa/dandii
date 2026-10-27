// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { RouteEditorDetail } from "@/features/console/types/console";

const save = vi.fn();
const duplicate = vi.fn();
const remove = vi.fn();

vi.mock("@/features/console/hooks/use-route-details-actions", () => ({
  useRouteDetailsActions: () => ({ isPending: false, save, duplicate, remove }),
}));

const { RouteDetailsTab } = await import("./route-details-tab");

const DETAIL = {
  id: "r1",
  shortName: "A1",
  longName: "Mexico ↔ Bole",
  type: 3,
  color: "D97706",
  textColor: null,
  operatorCode: null,
  operatorCreated: false,
  override: null,
  directions: [],
} as unknown as RouteEditorDetail;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("RouteDetailsTab", () => {
  it("starts with the route's values", () => {
    render(<RouteDetailsTab detail={DETAIL} onChanged={vi.fn()} />);
    expect((screen.getByLabelText("Short name *") as HTMLInputElement).value).toBe("A1");
    expect((screen.getByLabelText("Long name") as HTMLInputElement).value).toBe("Mexico ↔ Bole");
    expect((screen.getByLabelText("Route colour hex") as HTMLInputElement).value).toBe("D97706");
  });

  it("saves the edited values", async () => {
    render(<RouteDetailsTab detail={DETAIL} onChanged={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Short name *"), { target: { value: "A2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0]?.[0]).toMatchObject({ shortName: "A2", type: 3, color: "D97706", operatorCode: "" });
  });

  it("blocks the save and explains why when a required field is empty", async () => {
    render(<RouteDetailsTab detail={DETAIL} onChanged={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Short name *"), { target: { value: " " } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Short name is required")).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });

  it("wires duplicate and delete through to the actions", () => {
    render(<RouteDetailsTab detail={DETAIL} onChanged={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Duplicate" }));
    expect(duplicate).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Really delete" }));
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("shows the console-created notice only for operator-created routes", () => {
    const { unmount } = render(<RouteDetailsTab detail={DETAIL} onChanged={vi.fn()} />);
    expect(screen.queryByText(/Created in the console/)).toBeNull();
    unmount();
    render(<RouteDetailsTab detail={{ ...DETAIL, operatorCreated: true }} onChanged={vi.fn()} />);
    expect(screen.getByText(/Created in the console/)).toBeTruthy();
  });
});
