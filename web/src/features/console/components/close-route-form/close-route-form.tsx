"use client";

import { DateTimePicker } from "@/components/application/date-picker/date-time-picker";
import { PartialRangeFields } from "@/features/console/components/partial-range-fields";
import type { ClosureForm } from "@/features/console/hooks/use-closure-form";
import type { RouteStop } from "@/features/console/types/console";
import {
  CLOSURE_REASON_LABELS,
  CLOSURE_REASONS,
  MAINTAINER_REASONS,
  type ClosureReasonValue,
} from "@/lib/operators";

interface CloseRouteFormProps {
  form: ClosureForm;
  isMaintainer: boolean;
  isPending: boolean;
  routeStops: RouteStop[];
  stopsLoading: boolean;
  onSubmit: () => void;
}

const selectClass =
  "cursor-pointer rounded-lg border border-[#D6DCD0] bg-white px-2.5 py-2 text-[13px] font-normal text-[#1C2321]";
const labelClass = "flex flex-col gap-1 text-xs font-semibold text-[#5C6B5E]";
const radioLabelClass = "flex cursor-pointer items-center gap-2 text-[13px] text-[#1C2321]";

function submitLabel(isPending: boolean, partial: boolean): string {
  if (isPending) return "Closing…";
  return partial ? "Close this section" : "Close route";
}

export function CloseRouteForm({
  form,
  isMaintainer,
  isPending,
  routeStops,
  stopsLoading,
  onSubmit,
}: Readonly<CloseRouteFormProps>) {
  const availableReasons = isMaintainer ? MAINTAINER_REASONS : CLOSURE_REASONS;

  return (
    <div className="flex flex-col gap-2.5">
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-xs font-semibold text-[#5C6B5E]">Scope</legend>
        <label className={radioLabelClass}>
          <input
            type="radio"
            name="scope"
            checked={form.scope === "whole"}
            onChange={() => form.setScope("whole")}
          />
          Whole route
        </label>
        <label className={radioLabelClass}>
          <input
            type="radio"
            name="scope"
            checked={form.scope === "partial"}
            onChange={() => form.setScope("partial")}
          />
          Part of the route
        </label>
      </fieldset>

      {form.scope === "partial" && (
        <PartialRangeFields
          stopsLoading={stopsLoading}
          routeStops={routeStops}
          fromStopId={form.fromStopId}
          toStopId={form.toStopId}
          kind={form.kind}
          previewSentence={form.previewSentence}
          onFrom={form.setFromStopId}
          onTo={form.setToStopId}
          onKind={form.setKind}
        />
      )}

      <label className={labelClass}>
        Reason
        <select
          value={form.reason}
          onChange={(e) => form.setReason(e.target.value as ClosureReasonValue)}
          className={selectClass}
        >
          {availableReasons.map((value) => (
            <option key={value} value={value}>
              {CLOSURE_REASON_LABELS[value]}
            </option>
          ))}
        </select>
      </label>

      <label className={labelClass}>
        Note (optional)
        <input
          value={form.note}
          onChange={(e) => form.setNote(e.target.value)}
          placeholder="e.g. Adwa Victory Day"
          className="rounded-lg border border-[#D6DCD0] bg-white px-2.5 py-2 text-[13px] font-normal text-[#1C2321]"
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <DateTimePicker
          label="From"
          value={form.startsAt}
          minValue={form.nowFloor}
          onChange={form.changeStart}
          isInvalid={form.invalidField === "start"}
        />
        <DateTimePicker
          label="Until"
          value={form.endsAt}
          minValue={form.endMin}
          onChange={form.changeEnd}
          isInvalid={form.invalidField === "end"}
        />
      </div>
      {form.dateError && (
        <p className="text-[12px] font-medium text-[#B91C1C]">{form.dateError}</p>
      )}

      <button
        onClick={onSubmit}
        disabled={isPending || !form.partialReady}
        className="cursor-pointer self-start rounded-lg border border-[#FCA5A5] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50"
      >
        {submitLabel(isPending, form.scope === "partial")}
      </button>
    </div>
  );
}
