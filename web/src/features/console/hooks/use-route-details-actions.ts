"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteRoute, duplicateRoute, updateRouteFields } from "@/actions/route-edit";
import { toRouteEditInput } from "@/features/console/lib/route-details-form";
import type { RouteDetailsFormValues } from "@/features/console/schemas/route-details.schema";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";

interface DetailsTarget {
  id: string;
  shortName: string;
}

/** Save, duplicate and delete a route. Each reports in the editor's banner. */
export function useRouteDetailsActions(route: DetailsTarget, onChanged: () => void) {
  const router = useRouter();
  const setFeedback = useRouteEditorStore((s) => s.setFeedback);
  const [isPending, startTransition] = useTransition();

  const save = (values: RouteDetailsFormValues) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await updateRouteFields(toRouteEditInput(route.id, values));
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setFeedback({ kind: "ok", message: `${values.shortName} saved` });
      onChanged();
      router.refresh();
    });
  };

  const duplicate = () => {
    setFeedback(null);
    startTransition(async () => {
      const result = await duplicateRoute({ routeId: route.id });
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setFeedback({
        kind: "ok",
        message: "Copied. Metadata only — no stops or trips were copied.",
      });
      router.refresh();
    });
  };

  const remove = () => {
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteRoute({ routeId: route.id });
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setFeedback({ kind: "ok", message: `${route.shortName} deleted` });
      onChanged();
      router.refresh();
    });
  };

  return { isPending, save, duplicate, remove };
}
