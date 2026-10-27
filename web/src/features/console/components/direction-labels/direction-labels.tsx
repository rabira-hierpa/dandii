import type { RouteDirection } from "@/features/console/types/console";

interface DirectionLabelsProps {
  directions: RouteDirection[];
}

export function DirectionLabels({ directions }: Readonly<DirectionLabelsProps>) {
  if (directions.length === 0) return null;
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="text-xs font-semibold text-[#5C6B5E]">Direction labels</legend>
      <div className="grid grid-cols-2 gap-2">
        {directions.map((d) => (
          <div key={d.directionId} className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-[#7E9182]">
              Direction {d.directionId}
            </span>
            <div className="rounded-lg border border-[#E8EBE6] bg-[#F8FAF6] px-2.5 py-2 text-[13px] text-[#3D4A3F]">
              {d.headsign ?? "—"}
            </div>
          </div>
        ))}
      </div>
      <span className="text-[11px] text-[#7E9182]">
        From each direction&rsquo;s trip headsign. Editable with the trip editor.
      </span>
    </fieldset>
  );
}
