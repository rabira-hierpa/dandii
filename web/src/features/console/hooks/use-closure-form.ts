"use client";

import { useCallback, useMemo, useState } from "react";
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
import type { RouteStop } from "@/features/console/types/console";
import { describeClosure } from "@/lib/closures";
import type { ClosureReasonValue } from "@/lib/operators";

export type ClosureScope = "whole" | "partial";
export type PartialKind = "SEVERED" | "SKIPPED";

/**
 * The draft of a closure being filled in. Local on purpose: nothing outside the
 * Service tab reads it, and it is thrown away on submit.
 */
export function useClosureForm(isMaintainer: boolean, routeStops: RouteStop[]) {
  const [reason, setReason] = useState<ClosureReasonValue>(
    isMaintainer ? "MAINTENANCE" : "PUBLIC_HOLIDAY",
  );
  const [note, setNote] = useState("");
  const [range, setRange] = useState(() => defaultClosureWindow());
  const [dateError, setDateError] = useState<string | null>(null);
  // Floor for "no past dates", refreshed on each interaction so a panel left
  // open for hours doesn't keep validating against a stale minimum.
  const [nowFloor, setNowFloor] = useState(() => startOfMinute(new Date()));
  const [scope, setScope] = useState<ClosureScope>("whole");
  const [kind, setKind] = useState<PartialKind>("SEVERED");
  const [fromStopId, setFromStopId] = useState("");
  const [toStopId, setToStopId] = useState("");

  const previewSentence = useMemo(() => {
    if (scope !== "partial" || !fromStopId || !toStopId || routeStops.length === 0) {
      return null;
    }
    return describeClosure({ kind, fromStopId, toStopId }, routeStops);
  }, [scope, kind, fromStopId, toStopId, routeStops]);

  const changeStart = useCallback(
    (next: Date) => {
      const floor = startOfMinute(new Date());
      setNowFloor(floor);
      setRange((current) => applyStartChange(next, current, floor));
      setDateError(null);
    },
    [],
  );

  const changeEnd = useCallback(
    (next: Date) => {
      const floor = startOfMinute(new Date());
      setNowFloor(floor);
      setRange((current) => ({
        ...current,
        endsAt: applyEndChange(next, current.startsAt, floor),
      }));
      setDateError(null);
    },
    [],
  );

  /** Re-check the dates at submit time; records the error for the pickers. */
  const datesValid = useCallback(() => {
    const floor = startOfMinute(new Date());
    setNowFloor(floor);
    const error = validateWindow(range, floor);
    setDateError(error);
    return error === null;
  }, [range]);

  /** Back to a clean draft after a successful submit. */
  const resetAfterSubmit = useCallback(() => {
    setNote("");
    setScope("whole");
  }, []);

  return {
    reason,
    setReason,
    note,
    setNote,
    startsAt: range.startsAt,
    endsAt: range.endsAt,
    changeStart,
    changeEnd,
    endMin: minEnd(range.startsAt, nowFloor),
    nowFloor,
    dateError,
    invalidField: errorField(dateError),
    datesValid,
    scope,
    setScope,
    kind,
    setKind,
    fromStopId,
    setFromStopId,
    toStopId,
    setToStopId,
    previewSentence,
    partialReady: isPartialReady(scope, fromStopId, toStopId),
    resetAfterSubmit,
  };
}

export type ClosureForm = ReturnType<typeof useClosureForm>;
