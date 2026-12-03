"use client";

import type { UseFormReturn } from "react-hook-form";
import type { RouteDetailsFormValues } from "@/features/console/schemas/route-details.schema";
import { CONTINUOUS_OPTIONS } from "@/features/console/types/console";
import { cx } from "@/utils/cx";

const selectClass =
  "cursor-pointer rounded-lg border border-[#D6DCD0] bg-white px-2.5 py-2 text-[13px] font-normal text-[#1C2321]";
const labelClass = "flex flex-col gap-1 text-[11px] font-medium text-[#7E9182]";

/** A select yields "", which means "not set" — stored as null, not 0. */
const toFlag = (value: string): number | null => (value === "" ? null : Number(value));

interface FlagStopFieldsProps {
  form: UseFormReturn<RouteDetailsFormValues>;
}

export function FlagStopFields({ form }: Readonly<FlagStopFieldsProps>) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="text-xs font-semibold text-[#5C6B5E]">Flag-stop service</legend>
      <div className="grid grid-cols-2 gap-2">
        <label className={labelClass}>
          Pickup
          <select
            {...form.register("continuousPickup", { setValueAs: toFlag })}
            className={cx(selectClass)}
          >
            {CONTINUOUS_OPTIONS.map((opt) => (
              <option key={String(opt.value)} value={opt.value ?? ""}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Drop-off
          <select
            {...form.register("continuousDropOff", { setValueAs: toFlag })}
            className={cx(selectClass)}
          >
            {CONTINUOUS_OPTIONS.map((opt) => (
              <option key={String(opt.value)} value={opt.value ?? ""}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <span className="text-[11px] text-[#7E9182]">
        Lets riders board anywhere along the route, not only at listed stops — which is
        how most minibus service actually runs.
      </span>
    </fieldset>
  );
}
