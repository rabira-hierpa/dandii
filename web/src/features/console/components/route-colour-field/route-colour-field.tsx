"use client";

import type { UseFormReturn } from "react-hook-form";
import { useWatch } from "react-hook-form";
import type { RouteDetailsFormValues } from "@/features/console/schemas/route-details.schema";
import { cx } from "@/utils/cx";

/** Swatches operators reach for most; any hex is still accepted by the input. */
const COLOR_PRESETS = [
  "D97706", "F59E0B", "15803D", "22C55E", "1D4ED8", "3B82F6",
  "9333EA", "C026D3", "0F766E", "14B8A6", "B91C1C", "EF4444",
  "1C2321", "64748B", "78350F", "365314",
];

const inputClass =
  "rounded-lg border border-[#D6DCD0] bg-white px-2.5 py-2 text-[13px] font-normal text-[#1C2321] placeholder:text-[#9AA69C]";

interface RouteColourFieldProps {
  form: UseFormReturn<RouteDetailsFormValues>;
}

export function RouteColourField({ form }: Readonly<RouteColourFieldProps>) {
  const color = useWatch({ control: form.control, name: "color" });
  const error = form.formState.errors.color?.message;
  const swatch = color.trim().replace(/^#/, "");

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="text-xs font-semibold text-[#5C6B5E]">Route colour</legend>
      <div className="flex items-center gap-2">
        <span
          className="size-9 shrink-0 rounded-lg border border-[#D6DCD0]"
          style={{ background: swatch ? `#${swatch}` : "#F4F5F2" }}
        />
        <input
          {...form.register("color")}
          aria-label="Route colour hex"
          placeholder="D97706"
          className={cx(inputClass, "flex-1")}
        />
      </div>
      {error && <p className="text-[11.5px] font-medium text-[#B91C1C]">{error}</p>}
      <div className="mt-0.5 grid grid-cols-8 gap-1.5">
        {COLOR_PRESETS.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`Use colour #${hex}`}
            onClick={() => form.setValue("color", hex, { shouldDirty: true, shouldValidate: true })}
            className={cx(
              "size-6 cursor-pointer rounded-md border",
              swatch.toUpperCase() === hex
                ? "border-[#1C2321] ring-2 ring-[#1C2321]/20"
                : "border-black/10",
            )}
            style={{ background: `#${hex}` }}
          />
        ))}
      </div>
    </fieldset>
  );
}
