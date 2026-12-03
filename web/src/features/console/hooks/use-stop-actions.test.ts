// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteStopRow } from "@/features/console/types/console";

const createStop = vi.fn();
const deleteStop = vi.fn();
const renameStop = vi.fn();
const reorderRouteStops = vi.fn();
const setStopNameAm = vi.fn();
const refresh = vi.fn();

vi.mock("@/actions/stop-edit", () => ({
  createStop: (...a: unknown[]) => createStop(...a),
  deleteStop: (...a: unknown[]) => deleteStop(...a),
  renameStop: (...a: unknown[]) => renameStop(...a),
  reorderRouteStops: (...a: unknown[]) => reorderRouteStops(...a),
  setStopNameAm: (...a: unknown[]) => setStopNameAm(...a),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const { useStopActions } = await import("./use-stop-actions");

const STOP = { id: "s1", name: "Mexico", nameAm: null, lat: 9, lon: 38 } as RouteStopRow;
const feedback = () => useRouteEditorStore.getState().feedback;

function setup(onChanged = vi.fn()) {
  const hook = renderHook(() =>
    useStopActions({ routeId: "r1", directionId: 1, stopCount: 4, onChanged }),
  );
  return { ...hook, onChanged };
}

describe("useStopActions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRouteEditorStore.getState().resetForRoute();
  });
  afterEach(cleanup);

  describe("reorder", () => {
    it("saves the order, settles, and refreshes", async () => {
      reorderRouteStops.mockResolvedValue({ ok: true });
      const onSettled = vi.fn();
      const { result, onChanged } = setup();
      act(() => result.current.reorder(["b", "a"], onSettled));
      await waitFor(() => expect(onChanged).toHaveBeenCalled());
      expect(reorderRouteStops).toHaveBeenCalledWith({ routeId: "r1", directionId: 1, stopIds: ["b", "a"] });
      expect(onSettled).toHaveBeenCalled();
      expect(feedback()).toEqual({ kind: "ok", message: "Stop order saved" });
    });

    it("settles even when rejected, so the list snaps back", async () => {
      reorderRouteStops.mockResolvedValue({ ok: false, error: "Trips changed" });
      const onSettled = vi.fn();
      const { result, onChanged } = setup();
      act(() => result.current.reorder(["b", "a"], onSettled));
      await waitFor(() => expect(feedback()?.message).toBe("Trips changed"));
      expect(onSettled).toHaveBeenCalled();
      expect(onChanged).not.toHaveBeenCalled();
    });
  });

  describe("rename", () => {
    it("just closes the editor when nothing changed", () => {
      const onDone = vi.fn();
      const { result } = setup();
      act(() => result.current.rename(STOP, { name: " Mexico ", nameAm: "" }, onDone));
      expect(onDone).toHaveBeenCalled();
      expect(renameStop).not.toHaveBeenCalled();
      expect(setStopNameAm).not.toHaveBeenCalled();
    });

    it("renames only the English name when only it changed", async () => {
      renameStop.mockResolvedValue({ ok: true });
      const onDone = vi.fn();
      const { result } = setup();
      act(() => result.current.rename(STOP, { name: "Megenagna", nameAm: "" }, onDone));
      await waitFor(() => expect(onDone).toHaveBeenCalled());
      expect(renameStop).toHaveBeenCalledWith({ stopId: "s1", name: "Megenagna" });
      expect(setStopNameAm).not.toHaveBeenCalled();
      expect(feedback()?.message).toBe("Renamed to “Megenagna”");
    });

    it("saves an Amharic name, and clears it with null when blanked", async () => {
      setStopNameAm.mockResolvedValue({ ok: true });
      const { result } = setup();
      act(() => result.current.rename(STOP, { name: "Mexico", nameAm: "ሜክሲኮ" }, vi.fn()));
      await waitFor(() => expect(setStopNameAm).toHaveBeenCalledWith({ stopId: "s1", nameAm: "ሜክሲኮ" }));
      expect(feedback()?.message).toBe("Amharic name saved");

      const withAm = { ...STOP, nameAm: "ሜክሲኮ" } as RouteStopRow;
      act(() => result.current.rename(withAm, { name: "Mexico", nameAm: "" }, vi.fn()));
      await waitFor(() => expect(setStopNameAm).toHaveBeenLastCalledWith({ stopId: "s1", nameAm: null }));
    });

    it("keeps the editor open and shows the error when a name is rejected", async () => {
      renameStop.mockResolvedValue({ ok: false, error: "Name taken" });
      const onDone = vi.fn();
      const { result, onChanged } = setup();
      act(() => result.current.rename(STOP, { name: "Bole", nameAm: "" }, onDone));
      await waitFor(() => expect(feedback()?.message).toBe("Name taken"));
      expect(onDone).not.toHaveBeenCalled();
      expect(onChanged).not.toHaveBeenCalled();
    });
  });

  describe("remove", () => {
    it("deletes and refreshes, or explains the failure", async () => {
      deleteStop.mockResolvedValueOnce({ ok: false, error: "Used by trips" });
      const { result, onChanged } = setup();
      act(() => result.current.remove(STOP));
      await waitFor(() => expect(feedback()?.message).toBe("Used by trips"));
      expect(onChanged).not.toHaveBeenCalled();

      deleteStop.mockResolvedValueOnce({ ok: true });
      act(() => result.current.remove(STOP));
      await waitFor(() => expect(onChanged).toHaveBeenCalled());
      expect(feedback()?.message).toBe("Mexico removed");
    });
  });

  describe("create", () => {
    const input = { name: " New stop ", latText: "9.01", lonText: "38.75" };

    it("rejects unreadable coordinates without calling the server", () => {
      const { result } = setup();
      act(() => result.current.create({ ...input, latText: "north" }, vi.fn()));
      expect(createStop).not.toHaveBeenCalled();
      expect(feedback()).toEqual({ kind: "error", message: "Enter a latitude and longitude" });
    });

    it("appends the stop to this direction and closes the draft", async () => {
      createStop.mockResolvedValue({ ok: true, data: { addedToRoute: true } });
      const onDone = vi.fn();
      const { result, onChanged } = setup();
      act(() => result.current.create(input, onDone));
      await waitFor(() => expect(onDone).toHaveBeenCalled());
      expect(createStop).toHaveBeenCalledWith({
        name: "New stop",
        lat: 9.01,
        lon: 38.75,
        routeId: "r1",
        directionId: 1,
        sequence: 5,
      });
      expect(feedback()?.message).toBe("New stop added at the end of this direction");
      expect(onChanged).toHaveBeenCalled();
    });

    it("says so when the direction has no trips to add the stop to", async () => {
      createStop.mockResolvedValue({ ok: true, data: { addedToRoute: false } });
      const { result } = setup();
      act(() => result.current.create(input, vi.fn()));
      await waitFor(() => expect(feedback()?.message).toContain("no trips to add it to"));
    });

    it("keeps the draft when the server refuses", async () => {
      createStop.mockResolvedValue({ ok: false, error: "Outside Addis" });
      const onDone = vi.fn();
      const { result } = setup();
      act(() => result.current.create(input, onDone));
      await waitFor(() => expect(feedback()?.message).toBe("Outside Addis"));
      expect(onDone).not.toHaveBeenCalled();
    });
  });
});
