import { describe, expect, it } from "vitest";
import {
  applyEndChange,
  applyStartChange,
  defaultClosureWindow,
  errorField,
  isPartialReady,
  minEnd,
  startOfMinute,
  validateWindow,
} from "@/features/console/lib/closure-dates";

const at = (iso: string) => new Date(iso);
const NOW = at("2026-03-01T10:00:00.000Z");
const HOUR = 3_600_000;

describe("startOfMinute", () => {
  it("drops seconds and milliseconds without mutating the input", () => {
    const input = at("2026-03-01T10:00:42.500Z");
    expect(startOfMinute(input).toISOString()).toBe("2026-03-01T10:00:00.000Z");
    expect(input.getSeconds()).toBe(42);
  });
});

describe("defaultClosureWindow", () => {
  it("runs from this minute for 24 hours", () => {
    const w = defaultClosureWindow(at("2026-03-01T10:00:42.000Z"));
    expect(w.startsAt.toISOString()).toBe("2026-03-01T10:00:00.000Z");
    expect(w.endsAt.toISOString()).toBe("2026-03-02T10:00:00.000Z");
  });
});

describe("applyStartChange", () => {
  const current = { startsAt: NOW, endsAt: new Date(NOW.getTime() + 24 * HOUR) };

  it("clamps a past start to now", () => {
    const w = applyStartChange(new Date(NOW.getTime() - HOUR), current, NOW);
    expect(w.startsAt).toEqual(NOW);
    expect(w.endsAt).toEqual(current.endsAt);
  });

  it("slides the end to start + 1h when the start passes it", () => {
    const start = new Date(NOW.getTime() + 48 * HOUR);
    const w = applyStartChange(start, current, NOW);
    expect(w.startsAt).toEqual(start);
    expect(w.endsAt.getTime()).toBe(start.getTime() + HOUR);
  });

  it("also slides the end when the start equals it", () => {
    const w = applyStartChange(current.endsAt, current, NOW);
    expect(w.endsAt.getTime()).toBe(current.endsAt.getTime() + HOUR);
  });
});

describe("minEnd / applyEndChange", () => {
  it("floors at the later of start and now", () => {
    const later = new Date(NOW.getTime() + HOUR);
    expect(minEnd(later, NOW)).toEqual(later);
    expect(minEnd(new Date(NOW.getTime() - HOUR), NOW)).toEqual(NOW);
  });

  it("keeps a valid end and bumps an end at or before the floor", () => {
    const start = new Date(NOW.getTime() + HOUR);
    const good = new Date(start.getTime() + 5 * HOUR);
    expect(applyEndChange(good, start, NOW)).toEqual(good);
    expect(applyEndChange(start, start, NOW).getTime()).toBe(start.getTime() + HOUR);
    expect(applyEndChange(NOW, start, NOW).getTime()).toBe(start.getTime() + HOUR);
  });
});

describe("validateWindow", () => {
  const ok = { startsAt: NOW, endsAt: new Date(NOW.getTime() + HOUR) };

  it("accepts a sane window", () => {
    expect(validateWindow(ok, NOW)).toBeNull();
  });

  it("allows a start within the one-minute grace", () => {
    const w = { ...ok, startsAt: new Date(NOW.getTime() - 30_000) };
    expect(validateWindow(w, NOW)).toBeNull();
  });

  it("rejects a start in the past", () => {
    const w = { ...ok, startsAt: new Date(NOW.getTime() - 5 * 60_000) };
    expect(validateWindow(w, NOW)).toBe("Start cannot be in the past");
  });

  it("rejects an end in the past", () => {
    const w = {
      startsAt: new Date(NOW.getTime() - 10_000),
      endsAt: new Date(NOW.getTime() - 5 * 60_000),
    };
    expect(validateWindow(w, NOW)).toBe("End cannot be in the past");
  });

  it("rejects an end that is not after the start", () => {
    const w = { startsAt: new Date(NOW.getTime() + HOUR), endsAt: new Date(NOW.getTime() + HOUR) };
    expect(validateWindow(w, NOW)).toBe("End must be after start");
  });
});

describe("errorField", () => {
  it("maps messages to the picker they describe", () => {
    expect(errorField(null)).toBeNull();
    expect(errorField("Start cannot be in the past")).toBe("start");
    expect(errorField("End cannot be in the past")).toBe("end");
    expect(errorField("End must be after start")).toBe("start");
  });
});

describe("isPartialReady", () => {
  it("is always ready for the whole route", () => {
    expect(isPartialReady("whole", "", "")).toBe(true);
  });

  it("needs two different stops for a partial closure", () => {
    expect(isPartialReady("partial", "", "b")).toBe(false);
    expect(isPartialReady("partial", "a", "")).toBe(false);
    expect(isPartialReady("partial", "a", "a")).toBe(false);
    expect(isPartialReady("partial", "a", "b")).toBe(true);
  });
});
