// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RouteDetailsFormValues } from "@/features/console/schemas/route-details.schema";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";

const updateRouteFields = vi.fn();
const duplicateRoute = vi.fn();
const deleteRoute = vi.fn();
const refresh = vi.fn();

vi.mock("@/actions/route-edit", () => ({
  updateRouteFields: (...a: unknown[]) => updateRouteFields(...a),
  duplicateRoute: (...a: unknown[]) => duplicateRoute(...a),
  deleteRoute: (...a: unknown[]) => deleteRoute(...a),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const { useRouteDetailsActions } = await import("./use-route-details-actions");

const ROUTE = { id: "r1", shortName: "A24" };
const VALUES: RouteDetailsFormValues = {
  shortName: "A25",
  longName: "Line",
  desc: " note ",
  url: "",
  type: 3,
  color: "#D97706",
  textColor: "",
  operatorCode: "",
  continuousPickup: null,
  continuousDropOff: 1,
};
const feedback = () => useRouteEditorStore.getState().feedback;

describe("useRouteDetailsActions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRouteEditorStore.getState().resetForRoute();
  });
  afterEach(cleanup);

  it("saves the mapped payload, reports the new name and refreshes", async () => {
    updateRouteFields.mockResolvedValue({ ok: true });
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRouteDetailsActions(ROUTE, onChanged));
    act(() => result.current.save(VALUES));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(updateRouteFields).toHaveBeenCalledWith(
      expect.objectContaining({ routeId: "r1", shortName: "A25", desc: "note", color: "D97706", url: null, continuousDropOff: 1 }),
    );
    expect(feedback()).toEqual({ kind: "ok", message: "A25 saved" });
    expect(refresh).toHaveBeenCalled();
  });

  it("surfaces a save error without refreshing", async () => {
    updateRouteFields.mockResolvedValue({ ok: false, error: "Short name taken" });
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRouteDetailsActions(ROUTE, onChanged));
    act(() => result.current.save(VALUES));
    await waitFor(() => expect(feedback()?.message).toBe("Short name taken"));
    expect(onChanged).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it("duplicates, refreshing the page but not the map", async () => {
    duplicateRoute.mockResolvedValue({ ok: true });
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRouteDetailsActions(ROUTE, onChanged));
    act(() => result.current.duplicate());
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(duplicateRoute).toHaveBeenCalledWith({ routeId: "r1" });
    expect(feedback()?.message).toContain("Metadata only");
    expect(onChanged).not.toHaveBeenCalled();
  });

  it("deletes and reloads, or reports why it could not", async () => {
    deleteRoute.mockResolvedValueOnce({ ok: false, error: "Route has trips" });
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRouteDetailsActions(ROUTE, onChanged));
    act(() => result.current.remove());
    await waitFor(() => expect(feedback()?.message).toBe("Route has trips"));
    expect(onChanged).not.toHaveBeenCalled();

    deleteRoute.mockResolvedValueOnce({ ok: true });
    act(() => result.current.remove());
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(feedback()).toEqual({ kind: "ok", message: "A24 deleted" });
  });
});
