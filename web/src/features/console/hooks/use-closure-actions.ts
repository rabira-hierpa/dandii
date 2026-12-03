"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClosure, endClosure } from "@/actions/closures";
import type { ClosureForm } from "@/features/console/hooks/use-closure-form";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import { ga } from "@/lib/gtag";
import { CLOSURE_REASON_LABELS } from "@/lib/operators";

interface ClosureTarget {
  id: string;
  shortName: string;
}

/**
 * Close and reopen a route. Both report through the editor's feedback banner and
 * both refetch the map geometry, because a closure changes what is drawn.
 */
export function useClosureActions(route: ClosureTarget, onChanged: () => void) {
  const router = useRouter();
  const setFeedback = useRouteEditorStore((s) => s.setFeedback);
  const [isPending, startTransition] = useTransition();

  const refresh = () => {
    onChanged();
    router.refresh();
  };

  const close = (form: ClosureForm) => {
    if (!form.partialReady || !form.datesValid()) return;
    setFeedback(null);
    const partial = form.scope === "partial";
    startTransition(async () => {
      try {
        const result = await createClosure({
          routeId: route.id,
          reason: form.reason,
          note: form.note || undefined,
          startsAt: form.startsAt,
          endsAt: form.endsAt,
          kind: partial ? form.kind : "WHOLE_ROUTE",
          fromStopId: partial ? form.fromStopId : null,
          toStopId: partial ? form.toStopId : null,
        });
        if (!result.ok) {
          setFeedback({ kind: "error", message: result.error });
          return;
        }
        ga.consoleCloseRoute(route.id, form.reason);
        setFeedback({
          kind: "ok",
          message: `${route.shortName} ${partial ? "partially closed" : "closed"} · ${CLOSURE_REASON_LABELS[form.reason]}`,
        });
        form.resetAfterSubmit();
        refresh();
      } catch {
        setFeedback({ kind: "error", message: "Not allowed to create closures" });
      }
    });
  };

  const reopen = (closureId: string) => {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await endClosure(closureId);
        if (!result.ok) {
          setFeedback({ kind: "error", message: result.error });
          return;
        }
        ga.consoleReopenRoute(route.id);
        setFeedback({ kind: "ok", message: `${route.shortName} reopened` });
        refresh();
      } catch {
        setFeedback({ kind: "error", message: "Not allowed to end closures" });
      }
    });
  };

  return { isPending, close, reopen };
}
