import Link from "next/link";
import type { SubmissionItem } from "@/lib/account";
import { cx } from "@/utils/cx";

const MAX_SHOWN = 12;

const STATUS_LABEL: Record<SubmissionItem["status"], string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SUPERSEDED: "Superseded",
};

const STATUS_CLASS: Record<SubmissionItem["status"], string> = {
  PENDING: "bg-[#FEF7E0] text-[#B06000]",
  APPROVED: "bg-[#E6F4EA] text-[#137333]",
  REJECTED: "bg-[#FCE8E6] text-[#C5221F]",
  SUPERSEDED: "bg-[#F1F3F4] text-[#5F6368]",
};

export function FareSubmissionsList({ submissions }: Readonly<{ submissions: SubmissionItem[] }>) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between">
        <div className="text-[10.5px] font-semibold tracking-wide text-[#5F6368] uppercase">Fare submissions</div>
        <Link href="/profile#submissions" className="text-[11px] font-medium text-[#1A73E8] hover:underline">
          All
        </Link>
      </div>
      {submissions.length === 0 ? (
        <p className="py-3 text-[13px] text-[#80868B]">Fare edits you propose appear here after review.</p>
      ) : (
        submissions.slice(0, MAX_SHOWN).map((s) => (
          <Link
            key={s.id}
            href="/profile#submissions"
            className="flex flex-col gap-0.5 rounded-xl px-2 py-2 hover:bg-[#F8F9FA]"
          >
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#202124]">
                {s.routeShortName}
                <span className="ml-1.5 font-normal text-[#5F6368]">{s.routeLongName}</span>
              </span>
              <span className={cx("shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold", STATUS_CLASS[s.status])}>
                {STATUS_LABEL[s.status]}
              </span>
            </div>
            <div className="truncate text-[11.5px] text-[#5F6368]">{s.proposedLabel}</div>
          </Link>
        ))
      )}
    </div>
  );
}
