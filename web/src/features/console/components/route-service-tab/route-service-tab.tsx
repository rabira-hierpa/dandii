"use client";

import { CloseRouteForm } from "@/features/console/components/close-route-form";
import { ClosedRouteNotice } from "@/features/console/components/closed-route-notice";
import { useClosureActions } from "@/features/console/hooks/use-closure-actions";
import { useClosureForm } from "@/features/console/hooks/use-closure-form";
import { useRouteStopOptions } from "@/features/console/hooks/use-route-stop-options";
import type { NetworkRoute } from "@/features/console/types/network";

interface RouteServiceTabProps {
  readonly route: Pick<NetworkRoute, "id" | "shortName" | "closure">;
  readonly isMaintainer: boolean;
  /** Refetch the map geometry — a closure changes what is drawn. */
  readonly onChanged: () => void;
}

/**
 * Close or reopen a route, in whole or in part.
 *
 * Lives in its own tab because closures are the one thing here that isn't a
 * GTFS field: everything else edits the feed, this changes what riders are told
 * is running right now.
 */
export function RouteServiceTab({
  route,
  isMaintainer,
  onChanged,
}: RouteServiceTabProps) {
  const { stops, loading } = useRouteStopOptions(route.id, !route.closure);
  const form = useClosureForm(isMaintainer, stops);
  const actions = useClosureActions(route, onChanged);

  const { closure } = route;
  if (closure) {
    return (
      <ClosedRouteNotice
        routeId={route.id}
        closure={closure}
        isPending={actions.isPending}
        onReopen={() => actions.reopen(closure.id)}
      />
    );
  }

  return (
    <CloseRouteForm
      form={form}
      isMaintainer={isMaintainer}
      isPending={actions.isPending}
      routeStops={stops}
      stopsLoading={loading}
      onSubmit={() => actions.close(form)}
    />
  );
}
