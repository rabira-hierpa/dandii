import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { toggleSavedRoute } from "@/actions/saved-routes";
import type { AccountData } from "@/lib/account";
import { ga } from "@/lib/gtag";

function savedIdsOf(account: AccountData | null): Set<string> {
  return new Set(account?.savedRoutes.map((r) => r.routeId) ?? []);
}

/**
 * Saved-route ids with optimistic toggling. The server prop is the source of
 * truth: a refresh that delivers a new `account` replaces the local copy, and
 * a failed save rolls back to it.
 */
export function useSavedRoutes(account: AccountData | null) {
  const router = useRouter();
  const [saved, setSaved] = useState(() => savedIdsOf(account));
  const [prevAccount, setPrevAccount] = useState(account);
  // Resync during render (not in an effect) when the server data changes.
  if (account !== prevAccount) {
    setPrevAccount(account);
    setSaved(savedIdsOf(account));
  }

  const isSaved = useCallback((routeId: string) => saved.has(routeId), [saved]);

  const toggle = useCallback(
    (routeId: string) => {
      const nowSaved = !saved.has(routeId);
      setSaved((prev) => {
        const next = new Set(prev);
        if (nowSaved) next.add(routeId);
        else next.delete(routeId);
        return next;
      });
      ga.saveRoute(routeId, nowSaved);
      void toggleSavedRoute({ routeId }).then((res) => {
        if (res.ok) router.refresh();
        else setSaved(savedIdsOf(account));
      });
    },
    [saved, account, router],
  );

  return { isSaved, toggle };
}
