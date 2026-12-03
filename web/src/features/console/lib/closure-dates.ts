const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export interface ClosureWindow {
  startsAt: Date;
  endsAt: Date;
}

export function startOfMinute(date: Date): Date {
  const next = new Date(date);
  next.setSeconds(0, 0);
  return next;
}

/** Default window: from now for a day. */
export function defaultClosureWindow(now: Date = new Date()): ClosureWindow {
  return {
    startsAt: startOfMinute(now),
    endsAt: startOfMinute(new Date(now.getTime() + DAY_MS)),
  };
}

/**
 * The operator moved the start. Never before `now`; if that pushes the start
 * to or past the end, the end slides to one hour after.
 */
export function applyStartChange(
  next: Date,
  current: ClosureWindow,
  now: Date,
): ClosureWindow {
  const startsAt = next < now ? now : next;
  const endsAt =
    current.endsAt <= startsAt
      ? new Date(startsAt.getTime() + HOUR_MS)
      : current.endsAt;
  return { startsAt, endsAt };
}

/** The earliest the end may be: the start, or now if the start is already past. */
export function minEnd(startsAt: Date, now: Date): Date {
  return startsAt > now ? startsAt : now;
}

/** The operator moved the end. At or before the minimum, it becomes min + 1h. */
export function applyEndChange(next: Date, startsAt: Date, now: Date): Date {
  const floor = minEnd(startsAt, now);
  return next <= floor ? new Date(floor.getTime() + HOUR_MS) : next;
}

/**
 * Dates must still be sane at submit — the picker is not the only guard.
 * A minute of grace covers the gap between picking "now" and pressing submit.
 */
export function validateWindow(window: ClosureWindow, now: Date): string | null {
  const grace = now.getTime() - MINUTE_MS;
  if (window.startsAt.getTime() < grace) return "Start cannot be in the past";
  if (window.endsAt.getTime() < grace) return "End cannot be in the past";
  if (window.endsAt <= window.startsAt) return "End must be after start";
  return null;
}

/** Which picker an error message belongs to. */
export function errorField(error: string | null): "start" | "end" | null {
  if (!error) return null;
  return error.toLowerCase().includes("start") ? "start" : "end";
}

export function isPartialReady(
  scope: "whole" | "partial",
  fromStopId: string,
  toStopId: string,
): boolean {
  if (scope === "whole") return true;
  return Boolean(fromStopId) && Boolean(toStopId) && fromStopId !== toStopId;
}
