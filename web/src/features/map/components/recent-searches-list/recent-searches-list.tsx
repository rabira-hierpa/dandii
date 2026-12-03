import { SearchLg } from "@untitledui/icons";
import { clearRecentSearches, type RecentSearch } from "@/lib/recent-searches";

interface RecentSearchesListProps {
  recents: RecentSearch[];
  onSelectRecent: (query: string) => void;
}

export function RecentSearchesList({ recents, onSelectRecent }: Readonly<RecentSearchesListProps>) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between">
        <div className="text-[10.5px] font-semibold tracking-wide text-[#5F6368] uppercase">Recent searches</div>
        {recents.length > 0 && (
          <button
            type="button"
            onClick={() => clearRecentSearches()}
            className="cursor-pointer text-[11px] font-medium text-[#5F6368] hover:text-[#D93025]"
          >
            Clear
          </button>
        )}
      </div>
      {recents.length === 0 ? (
        <p className="py-3 text-[13px] text-[#80868B]">Searches you run show up here.</p>
      ) : (
        recents.map((r) => (
          <button
            key={r.at}
            type="button"
            onClick={() => onSelectRecent(r.q)}
            className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-left text-[13px] text-[#202124] hover:bg-[#F8F9FA]"
          >
            <SearchLg className="size-4 text-[#9AA69C]" />
            <span className="min-w-0 truncate">{r.q}</span>
          </button>
        ))
      )}
    </div>
  );
}
