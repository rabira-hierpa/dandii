import { BankNote02, Bookmark, Clock } from "@untitledui/icons";
import type { LibrarySection } from "@/features/map/types/layout";
import { cx } from "@/utils/cx";

interface RailItem {
  id: LibrarySection;
  label: string;
  icon: typeof Bookmark;
  badge?: number;
  requiresAuth?: boolean;
}

interface LibraryIconRailProps {
  section: LibrarySection | null;
  onSelect: (section: LibrarySection) => void;
  unseenCount: number;
  signedIn: boolean;
}

const MAX_BADGE = 9;

function railItems(unseenCount: number): RailItem[] {
  return [
    { id: "saved", label: "Saved routes", icon: Bookmark, requiresAuth: true },
    { id: "recent", label: "Recent searches", icon: Clock },
    { id: "submissions", label: "Fare submissions", icon: BankNote02, badge: unseenCount, requiresAuth: true },
  ];
}

/**
 * Narrow icon strip (Saved / Recent / Fare submissions). Lives on the left
 * edge of the explore panel when the hamburger is open.
 */
export function LibraryIconRail({ section, onSelect, unseenCount, signedIn }: Readonly<LibraryIconRailProps>) {
  return (
    <nav
      aria-label="Library"
      className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-[#EEF1EA] bg-[#FAFBFA] py-3 max-sm:w-11"
    >
      {railItems(unseenCount).map((item) => {
        const Icon = item.icon;
        const active = section === item.id;
        const disabled = item.requiresAuth && !signedIn;
        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            title={disabled ? "Sign in to use this" : item.label}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            onClick={() => onSelect(item.id)}
            className={cx(
              "relative flex size-9 cursor-pointer items-center justify-center rounded-xl transition-colors",
              disabled && "cursor-not-allowed opacity-40",
              active ? "bg-[#E8F0FE] text-[#1A73E8]" : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]",
            )}
          >
            <Icon className="size-5" />
            {item.badge != null && item.badge > 0 && (
              <span className="absolute top-0.5 right-0.5 flex min-w-3.5 items-center justify-center rounded-full bg-[#D93025] px-0.5 text-[9px] font-bold text-white">
                {item.badge > MAX_BADGE ? `${MAX_BADGE}+` : item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
