"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useStopPlacementStore } from "@/features/console/stores/stop-placement-store";
import { cx } from "@/utils/cx";

interface NewStopPanelProps {
  isPending: boolean;
  /** Resolves `onDone` once the stop is saved, so the draft can close. */
  onCreate: (input: { name: string; latText: string; lonText: string }, onDone: () => void) => void;
}

const inputClass =
  "rounded-lg border border-[#D6DCD0] bg-white px-2.5 py-2 text-[13px] font-normal text-[#1C2321] placeholder:text-[#9AA69C]";

export function NewStopPanel({ isPending, onCreate }: Readonly<NewStopPanelProps>) {
  const t = useTranslations("console.stops");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const placing = useStopPlacementStore((s) => s.placing);
  const picked = useStopPlacementStore((s) => s.picked);
  const outOfBounds = useStopPlacementStore((s) => s.outOfBounds);
  const startPlacing = useStopPlacementStore((s) => s.startPlacing);
  const cancelPlacing = useStopPlacementStore((s) => s.cancelPlacing);
  const resetPlacement = useStopPlacementStore((s) => s.reset);
  const latText = useStopPlacementStore((s) => s.latText);
  const lonText = useStopPlacementStore((s) => s.lonText);
  const setLatText = useStopPlacementStore((s) => s.setLatText);
  const setLonText = useStopPlacementStore((s) => s.setLonText);

  if (!creating) {
    return (
      <button
        type="button"
        onClick={() => setCreating(true)}
        className="cursor-pointer rounded-lg border border-dashed border-[#C3CBBD] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#3D4A3F] hover:bg-[#F8FAF6]"
      >
        {t("createStop")}
      </button>
    );
  }

  const close = () => {
    setCreating(false);
    resetPlacement();
  };

  const submit = () =>
    onCreate({ name, latText, lonText }, () => {
      close();
      setName("");
    });

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[#D6DCD0] bg-[#F8FAF6] p-2.5">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("stopName")}
        className={inputClass}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={placing ? cancelPlacing : startPlacing}
          aria-pressed={placing}
          className={cx(
            "cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold",
            placing
              ? "border-[#D97706] bg-[#FFFBEB] text-[#B45309]"
              : "border-[#D6DCD0] bg-white text-[#3D4A3F] hover:bg-[#F4F6F2]",
          )}
        >
          {placing ? t("pickingHint") : t("pickOnMap")}
        </button>
        {picked && !placing && (
          <span className="text-[11px] text-[#15803D]">{t("positionSet")}</span>
        )}
      </div>
      {outOfBounds && <p className="text-[11px] text-[#B45309]">{t("outsideAddis")}</p>}
      <div className="grid grid-cols-2 gap-2">
        <input
          value={latText}
          onChange={(e) => setLatText(e.target.value)}
          placeholder={t("latitude")}
          inputMode="decimal"
          className={inputClass}
        />
        <input
          value={lonText}
          onChange={(e) => setLonText(e.target.value)}
          placeholder={t("longitude")}
          inputMode="decimal"
          className={inputClass}
        />
      </div>
      <p className="text-[11px] text-[#7E9182]">
        Added to the end of this direction. Times are left blank — inventing an
        arrival nobody measured would be worse than leaving it empty.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={isPending || name.trim() === ""}
          className="cursor-pointer rounded-lg bg-[#1C2321] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#2C3531] disabled:opacity-50"
        >
          {isPending ? t("creating") : t("create")}
        </button>
        <button
          type="button"
          onClick={close}
          className="cursor-pointer text-[12.5px] font-medium text-[#5C6B5E] hover:underline"
        >
          {t("cancel")}
        </button>
      </div>
    </div>
  );
}
