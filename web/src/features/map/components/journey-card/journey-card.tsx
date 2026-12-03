import { formatMinutes } from "@/features/map/lib/format";
import type { TransferJourney } from "@/types/map";
import { cx } from "@/utils/cx";

const FALLBACK_COLOR = "#5F6368";

interface JourneyCardProps {
  journey: TransferJourney;
  active: boolean;
  onClick: () => void;
}

/** One multi-leg (transfer) result from the OTP fallback. */
export function JourneyCard({ journey, active, onClick }: Readonly<JourneyCardProps>) {
  const color = journey.primaryOperator?.color ?? FALLBACK_COLOR;
  const transitLegs = journey.legs.filter((l) => l.mode !== "WALK");
  return (
    <button
      onClick={onClick}
      className={cx(
        "flex cursor-pointer flex-col gap-1.5 rounded-2xl border-2 p-3 text-left transition-colors",
        active ? "bg-white shadow-md" : "border-transparent bg-[#F8F9FA] hover:bg-[#F1F3F4]",
      )}
      style={active ? { borderColor: color } : undefined}
    >
      <div className="flex items-center gap-1.5">
        {transitLegs.map((leg, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-[#9AA0A6]">→</span>}
            <span
              className="shrink-0 rounded-md px-1.5 py-0.5 text-[11.5px] font-bold text-white"
              style={{ background: leg.operator?.color ?? FALLBACK_COLOR }}
            >
              {leg.routeShortName ?? leg.mode}
            </span>
          </span>
        ))}
        <span className="ml-auto text-[16px] font-bold text-[#202124]">
          {formatMinutes(journey.totalSecs)}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] text-[#5F6368]">
        <span>
          {journey.transfers} transfer{journey.transfers === 1 ? "" : "s"}
        </span>
        {journey.walkMeters > 0 && (
          <>
            <span>·</span>
            <span>{journey.walkMeters} m walk</span>
          </>
        )}
        {journey.fareEtb != null && (
          <span className="ml-auto font-semibold text-[#202124]">≈ {journey.fareEtb} ETB</span>
        )}
      </div>
    </button>
  );
}
