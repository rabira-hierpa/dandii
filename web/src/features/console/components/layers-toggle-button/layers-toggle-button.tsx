"use client";

import { LayersThree01 } from "@untitledui/icons";
import { useMapStore } from "@/stores/map-store";

export function LayersToggleButton() {
  const layersOpen = useMapStore((s) => s.layersOpen);
  const setLayersOpen = useMapStore((s) => s.setLayersOpen);

  return (
    <button
      type="button"
      aria-label="Transit layers"
      aria-pressed={layersOpen}
      onClick={() => setLayersOpen(!layersOpen)}
      className="absolute bottom-4 left-4 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#5C6B5E] shadow-[0_1px_4px_rgba(0,0,0,0.3)] hover:text-[#1C2321] active:scale-95"
    >
      <LayersThree01 className="size-5.5" />
    </button>
  );
}
