import { FareSubmissionsList } from "@/features/map/components/fare-submissions-list";
import { RecentSearchesList } from "@/features/map/components/recent-searches-list";
import { SavedRoutesList } from "@/features/map/components/saved-routes-list";
import { SignInPrompt } from "@/features/map/components/sign-in-prompt";
import type { LibrarySection } from "@/features/map/types/layout";
import type { AccountData } from "@/lib/account";
import type { RecentSearch } from "@/lib/recent-searches";

interface LibraryPanelProps {
  section: LibrarySection;
  account: AccountData | null;
  recents: RecentSearch[];
  onSelectRoute: (routeId: string) => void;
  onSelectRecent: (query: string) => void;
  signedIn: boolean;
}

/** Body for the open library section. Saved and Submissions need an account. */
export function LibraryPanel({
  section,
  account,
  recents,
  onSelectRoute,
  onSelectRecent,
  signedIn,
}: Readonly<LibraryPanelProps>) {
  if (section === "recent") {
    return <RecentSearchesList recents={recents} onSelectRecent={onSelectRecent} />;
  }
  if (section === "saved") {
    return signedIn ? (
      <SavedRoutesList routes={account?.savedRoutes ?? []} onSelectRoute={onSelectRoute} />
    ) : (
      <SignInPrompt action="save routes" />
    );
  }
  return signedIn ? (
    <FareSubmissionsList submissions={account?.submissions ?? []} />
  ) : (
    <SignInPrompt action="track fare edits" />
  );
}
