// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useClosureForm } from "@/features/console/hooks/use-closure-form";

const STOPS = [{ id: "a", name: "Alpha" }, { id: "b", name: "Beta" }];
const NOW = new Date("2026-03-01T10:00:30.000Z");

describe("useClosureForm", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("starts as a whole-route, 24-hour draft with a role-appropriate reason", () => {
    const maintainer = renderHook(() => useClosureForm(true, [])).result.current;
    const admin = renderHook(() => useClosureForm(false, [])).result.current;
    expect(maintainer.reason).toBe("MAINTENANCE");
    expect(admin.reason).toBe("PUBLIC_HOLIDAY");
    expect(maintainer.scope).toBe("whole");
    expect(maintainer.endsAt.getTime() - maintainer.startsAt.getTime()).toBe(24 * 3_600_000);
    expect(maintainer.partialReady).toBe(true);
  });

  it("needs two distinct stops before a partial closure is ready", () => {
    const { result } = renderHook(() => useClosureForm(true, STOPS));
    act(() => result.current.setScope("partial"));
    expect(result.current.partialReady).toBe(false);
    act(() => {
      result.current.setFromStopId("a");
      result.current.setToStopId("a");
    });
    expect(result.current.partialReady).toBe(false);
    act(() => result.current.setToStopId("b"));
    expect(result.current.partialReady).toBe(true);
  });

  it("builds a preview sentence only for a complete partial range", () => {
    const { result } = renderHook(() => useClosureForm(true, STOPS));
    expect(result.current.previewSentence).toBeNull();
    act(() => {
      result.current.setScope("partial");
      result.current.setFromStopId("a");
      result.current.setToStopId("b");
    });
    expect(result.current.previewSentence).toContain("Alpha");
    expect(result.current.previewSentence).toContain("Beta");
  });

  it("moving the start past the end slides the end an hour after it", () => {
    const { result } = renderHook(() => useClosureForm(true, []));
    const start = new Date(NOW.getTime() + 72 * 3_600_000);
    act(() => result.current.changeStart(start));
    expect(result.current.startsAt).toEqual(start);
    expect(result.current.endsAt.getTime()).toBe(start.getTime() + 3_600_000);
  });

  it("flags a past start at submit and clears the error on the next edit", () => {
    const { result } = renderHook(() => useClosureForm(true, []));
    // Time passes while the form sits open.
    vi.setSystemTime(new Date(NOW.getTime() + 10 * 60_000));
    let valid = true;
    act(() => {
      valid = result.current.datesValid();
    });
    expect(valid).toBe(false);
    expect(result.current.dateError).toBe("Start cannot be in the past");
    expect(result.current.invalidField).toBe("start");
    act(() => result.current.changeEnd(new Date(NOW.getTime() + 96 * 3_600_000)));
    expect(result.current.dateError).toBeNull();
  });

  it("resetAfterSubmit clears the note and returns to whole-route", () => {
    const { result } = renderHook(() => useClosureForm(true, []));
    act(() => {
      result.current.setNote("Adwa");
      result.current.setScope("partial");
    });
    act(() => result.current.resetAfterSubmit());
    expect(result.current.note).toBe("");
    expect(result.current.scope).toBe("whole");
  });
});
