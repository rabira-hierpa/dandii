import { panelLayoutOf } from "@/features/map/lib/panel-layout";
import { useExploreStore } from "@/features/map/stores/explore-store";
import type { PanelLayout } from "@/features/map/types/layout";

/** Reactive footprint of the desktop left panel. */
export function usePanelLayout(): PanelLayout {
  const collapsed = useExploreStore((s) => s.collapsed);
  const detailSource = useExploreStore((s) => s.detailSource);
  return panelLayoutOf(collapsed, detailSource);
}

/** The same value read once, for event handlers and effects that must not re-run on change. */
export function readPanelLayout(): PanelLayout {
  const { collapsed, detailSource } = useExploreStore.getState();
  return panelLayoutOf(collapsed, detailSource);
}
