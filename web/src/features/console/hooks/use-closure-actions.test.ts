// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ClosureForm } from "@/features/console/hooks/use-closure-form";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";

const createClosure = vi.fn();
const endClosure = vi.fn();
const refresh = vi.fn();

vi.mock("@/actions/closures", () => ({
  createClosure: (...args: unknown[]) => createClosure(...args),
  endClosure: (...args: unknown[]) => endClosure(...args),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/gtag", () => ({
  ga: { consoleCloseRoute: vi.fn(), consoleReopenRoute: vi.fn() },
}));

const { useClosureActions } = await import("./use-closure-actions");

const ROUTE = { id: "r1", shortName: "A24" };
const START = new Date("2026-03-01T10:00:00Z");
const END = new Date("2026-03-02T10:00:00Z");

function formStub(overrides: Partial<ClosureForm> = {}): ClosureForm {
  return {
    reason: "MAINTENANCE",
    note: "",
    startsAt: START,
    endsAt: END,
    scope: "whole",
    kind: "SEVERED",
    fromStopId: "",
    toStopId: "",
    partialReady: true,
    datesValid: () => true,
    resetAfterSubmit: vi.fn(),
    ...overrides,
  } as unknown as ClosureForm;
}

const feedback = () => useRouteEditorStore.getState().feedback;

describe("useClosureActions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRouteEditorStore.getState().resetForRoute();
  });
  afterEach(cleanup);

  it("closes the whole route, reports it, then refreshes", async () => {
    createClosure.mockResolvedValue({ ok: true });
    const onChanged = vi.fn();
    const form = formStub();
    const { result } = renderHook(() => useClosureActions(ROUTE, onChanged));
    act(() => result.current.close(form));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(createClosure).toHaveBeenCalledWith({
      routeId: "r1",
      reason: "MAINTENANCE",
      note: undefined,
      startsAt: START,
      endsAt: END,
      kind: "WHOLE_ROUTE",
      fromStopId: null,
      toStopId: null,
    });
    expect(feedback()).toEqual({ kind: "ok", message: expect.stringContaining("A24 closed") });
    expect(form.resetAfterSubmit).toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();
  });

  it("sends the stop range and kind for a partial closure", async () => {
    createClosure.mockResolvedValue({ ok: true });
    const form = formStub({ scope: "partial", kind: "SKIPPED", fromStopId: "a", toStopId: "b", note: "x" });
    const { result } = renderHook(() => useClosureActions(ROUTE, vi.fn()));
    act(() => result.current.close(form));
    await waitFor(() => expect(createClosure).toHaveBeenCalled());
    expect(createClosure).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "SKIPPED", fromStopId: "a", toStopId: "b", note: "x" }),
    );
    await waitFor(() => expect(feedback()?.message).toContain("partially closed"));
  });

  it("does nothing when the range or dates are not valid", () => {
    const { result } = renderHook(() => useClosureActions(ROUTE, vi.fn()));
    act(() => result.current.close(formStub({ partialReady: false })));
    act(() => result.current.close(formStub({ datesValid: () => false })));
    expect(createClosure).not.toHaveBeenCalled();
  });

  it("shows the server's error and leaves the draft alone", async () => {
    createClosure.mockResolvedValue({ ok: false, error: "Overlaps another closure" });
    const onChanged = vi.fn();
    const form = formStub();
    const { result } = renderHook(() => useClosureActions(ROUTE, onChanged));
    act(() => result.current.close(form));
    await waitFor(() => expect(feedback()?.message).toBe("Overlaps another closure"));
    expect(form.resetAfterSubmit).not.toHaveBeenCalled();
    expect(onChanged).not.toHaveBeenCalled();
  });

  it("reports a thrown permission failure", async () => {
    createClosure.mockRejectedValue(new Error("forbidden"));
    const { result } = renderHook(() => useClosureActions(ROUTE, vi.fn()));
    act(() => result.current.close(formStub()));
    await waitFor(() =>
      expect(feedback()).toEqual({ kind: "error", message: "Not allowed to create closures" }),
    );
  });

  it("reopens a route", async () => {
    endClosure.mockResolvedValue({ ok: true });
    const onChanged = vi.fn();
    const { result } = renderHook(() => useClosureActions(ROUTE, onChanged));
    act(() => result.current.reopen("c1"));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(endClosure).toHaveBeenCalledWith("c1");
    expect(feedback()).toEqual({ kind: "ok", message: "A24 reopened" });
  });

  it("reports a reopen error and a thrown failure", async () => {
    endClosure.mockResolvedValueOnce({ ok: false, error: "Already ended" });
    const { result } = renderHook(() => useClosureActions(ROUTE, vi.fn()));
    act(() => result.current.reopen("c1"));
    await waitFor(() => expect(feedback()?.message).toBe("Already ended"));
    endClosure.mockRejectedValueOnce(new Error("forbidden"));
    act(() => result.current.reopen("c1"));
    await waitFor(() => expect(feedback()?.message).toBe("Not allowed to end closures"));
  });
});
