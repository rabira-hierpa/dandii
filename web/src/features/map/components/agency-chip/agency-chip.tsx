import { OPERATOR_META, type OperatorCode } from "@/lib/operators";
import { cx } from "@/utils/cx";

interface AgencyChipProps {
  code: OperatorCode;
  active: boolean;
  onToggle: (code: OperatorCode) => void;
  /** Result count shown after the name (directions); omitted in search. */
  count?: number;
}

/** One agency filter pill, in the operator's own colour when switched on. */
export function AgencyChip({ code, active, onToggle, count }: Readonly<AgencyChipProps>) {
  const meta = OPERATOR_META[code];
  return (
    <button
      type="button"
      onClick={() => onToggle(code)}
      aria-pressed={active}
      className={cx(
        "flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
        active
          ? "border-transparent text-white"
          : "border-[#DADCE0] text-[#3D4A3F] hover:bg-[#F4F5F2]",
      )}
      style={active ? { background: meta.color } : undefined}
    >
      <span
        className="size-2 rounded-full"
        style={{ background: active ? "rgba(255,255,255,0.9)" : meta.color }}
      />
      {meta.short}
      {count !== undefined && (
        <span className={cx("tabular-nums", active ? "opacity-90" : "text-[#80868B]")}>
          {count}
        </span>
      )}
    </button>
  );
}
