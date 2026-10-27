"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MapGl, {
  Layer,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import type { FilterSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { SearchLg } from "@untitledui/icons";
import { toggleSavedRoute } from "@/actions/saved-routes";
import { RouteChip } from "@/components/route-chip";
import type { AccountData } from "@/lib/account";
import {
  CLOSED_ROUTE_COLOR,
  OPERATOR_CODES,
  OPERATOR_META,
  type OperatorCode,
} from "@/lib/operators";
import { recordSearch, useRecentSearches } from "@/lib/recent-searches";
import { localizedStopName } from "@/lib/stop-i18n";
import { useMapStore } from "@/stores/map-store";
import { cx } from "@/utils/cx";
import { AccountMenu } from "@/features/map/components/account-menu";
import { BottomSheet } from "@/features/map/components/bottom-sheet";
import { DirectionsPanel, type DirectionsEndpoint } from "@/features/map/components/directions-panel";
import { FloatingControls } from "@/features/map/components/floating-controls";
import { LayersPanel } from "@/components/map-kit/layers-panel";
import {
  LibraryIconRail,
  LibraryMenuButton,
  LibraryPanel,
  type LibrarySection,
} from "@/features/map/components/library-rail";
import { BlueDotMarker } from "@/features/map/components/markers";
import { DandiiLogo } from "@/components/foundations/logo/dandii-logo";
import { useLocale, useTranslations } from "next-intl";
import { LocaleToggle } from "@/components/foundations/locale-toggle";
import {
  closedStopIds,
  closedWindow,
  splitShapeByClosureWindow,
  type ClosureRange,
} from "@/lib/closures";
import { ga } from "@/lib/gtag";
import {
  ADDIS_CENTER,
  applyRouteHoverTransitions,
  BASEMAP_STYLE,
  ROUTE_HOVER_CASING_WIDTH,
  ROUTE_HOVER_LINE_WIDTH,
  ROUTE_LINE_COLOR,
  ROUTE_LINE_WIDTH,
} from "@/components/map-kit/map-style";
import { RouteSheet } from "@/features/map/components/route-sheet";
import { StopMarkersLayer } from "@/components/map-kit/stop-markers-layer";
import type {
  DirectRoute,
  RouteDetail,
  RouteHoverPreview,
  RouteSearchResult,
  StopSearchResult,
  TransferJourney,
} from "@/types/map";

function boundsOf(coordinates: [number, number][]) {
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;
  for (const [lon, lat] of coordinates) {
    if (lon < minLon) minLon = lon;
    if (lat < minLat) minLat = lat;
    if (lon > maxLon) maxLon = lon;
    if (lat > maxLat) maxLat = lat;
  }
  return [
    [minLon, minLat],
    [maxLon, maxLat],
  ] as [[number, number], [number, number]];
}

/** Desktop left-panel footprint used by fitBounds. */
type PanelLayout = "collapsed" | "one" | "two";

/**
 * Padding that keeps geometry clear of the sheet (mobile) or panel
 * (desktop). Layout tracks collapsed (~40) / one-col (~440) / two-col (~840),
 * plus ~48px when the hamburger library rail is open.
 */
function fitPadding(layout: PanelLayout = "one", libraryRail = false) {
  const mobile =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 639px)").matches;
  if (mobile) {
    return {
      top: 90,
      bottom: Math.round(window.innerHeight * 0.5),
      left: 40,
      right: 40,
    };
  }
  const rail = libraryRail ? 48 : 0;
  const left =
    layout === "collapsed" ? 40 : layout === "two" ? 840 + rail : 440 + rail;
  return { top: 80, bottom: 80, left, right: 80 };
}

const routeHoverCache = new Map<string, RouteHoverPreview>();

/** Stop details card shared by the mobile sheet and the desktop side panel. */
function StopCard({
  stop,
  onDirections,
}: {
  stop: StopSearchResult;
  onDirections: (stop: StopSearchResult) => void;
}) {
  const t = useTranslations("map");
  const locale = useLocale();
  return (
    <div className="rounded-2xl bg-[#F8F9FA] p-3.5">
      <div className="flex items-center gap-2.5">
        <span className="size-3 shrink-0 rounded-full border-[3px] border-[#1A73E8] bg-white" />
        <div className="min-w-0 flex-1 text-[14px] font-semibold text-[#202124]">
          {localizedStopName(stop, locale)}
        </div>
      </div>
      <div className="mt-1 pl-5.5 text-[11.5px] text-[#5F6368]">
        {stop.lat.toFixed(5)}, {stop.lon.toFixed(5)}
      </div>
      <button
        className="mt-3 w-full cursor-pointer rounded-full bg-[#1A73E8] py-2 text-[13px] font-semibold text-white hover:bg-[#1765CC]"
        onClick={() => onDirections(stop)}
        type="button"
      >
        {t("directionsToHere")}
      </button>
    </div>
  );
}

interface PublicMapProps {
  user: { name: string; email: string; hasConsoleAccess: boolean } | null;
  account: AccountData | null;
}

export function PublicMap({ user, account }: Readonly<PublicMapProps>) {
  const router = useRouter();
  const mapRef = useRef<MapRef>(null);
  const tMap = useTranslations("map");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { selectedRouteId, setSelectedRouteId, hiddenOperators, setSheetSnap } =
    useMapStore();

  // Optimistic saved-route ids (server data + local toggles). Re-sync from the
  // server prop across router.refresh() cycles via render-time comparison.
  const [savedRouteIds, setSavedRouteIds] = useState<Set<string>>(
    () => new Set(account?.savedRoutes.map((r) => r.routeId) ?? []),
  );
  const [prevAccount, setPrevAccount] = useState(account);
  if (account !== prevAccount) {
    setPrevAccount(account);
    setSavedRouteIds(new Set(account?.savedRoutes.map((r) => r.routeId) ?? []));
  }

  // Recent searches (localStorage) shown in the sidebar — reactive via an
  // external store, so recordSearch/clear below update it with no effect.
  const recentSearches = useRecentSearches();

  // Desktop sidebar collapse (Google-Maps chevron). Desktop-only; the mobile
  // bottom sheet has its own snap points.
  const [collapsed, setCollapsed] = useState(false);

  // Agency filter for search results (empty = all agencies). Narrows the
  // routes query server-side so the 8-result cap goes to the chosen agencies.
  const [operatorFilter, setOperatorFilter] = useState<Set<OperatorCode>>(
    new Set(),
  );
  const toggleOperatorFilter = (code: OperatorCode) =>
    setOperatorFilter((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      ga.filterAgency("explore", [...next]);
      return next;
    });

  // Hamburger library rail: Saved / Recent / Fare submissions.
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [librarySection, setLibrarySection] = useState<LibrarySection | null>(
    null,
  );

  // How the current detail was opened — drives State B (two-col) vs State C
  // (detail stacked under search in the left panel, like Maps POI).
  const [detailSource, setDetailSource] = useState<"search" | "direct" | null>(
    null,
  );

  const [geojson, setGeojson] = useState<GeoJSON.FeatureCollection | null>(
    null,
  );
  const [hubStops, setHubStops] = useState<StopSearchResult[]>([]);
  const [hoveredRouteId, setHoveredRouteId] = useState<string | null>(null);
  const [fetchedHoverPreview, setFetchedHoverPreview] = useState<{
    routeId: string;
    data: RouteHoverPreview;
  } | null>(null);
  const [tab, setTab] = useState<"explore" | "directions">("explore");
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    routes: RouteSearchResult[];
    stops: StopSearchResult[];
  }>({ routes: [], stops: [] });
  const [routeDetail, setRouteDetail] = useState<{
    routeId: string;
    detail: RouteDetail;
  } | null>(null);
  const [selectedStop, setSelectedStop] = useState<StopSearchResult | null>(
    null,
  );
  const [stopBounceKey, setStopBounceKey] = useState(0);
  const [myLocation, setMyLocation] = useState<{
    lat: number;
    lon: number;
  } | null>(null);

  // Directions state
  const [directionsResults, setDirectionsResults] = useState<
    DirectRoute[] | null
  >(null);
  const [selectedDirectId, setSelectedDirectId] = useState<string | null>(null);
  const [fallbackResults, setFallbackResults] = useState<
    TransferJourney[] | null
  >(null);
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(
    null,
  );
  const [dirOperators, setDirOperators] = useState<Set<OperatorCode>>(
    () => new Set(),
  );
  const toggleDirOperator = (code: OperatorCode) =>
    setDirOperators((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      ga.filterAgency("directions", [...next]);
      return next;
    });
  const [endpoints, setEndpoints] = useState<{
    from: DirectionsEndpoint;
    to: DirectionsEndpoint;
  } | null>(null);
  // Lifted from DirectionsPanel — it renders twice (mobile sheet + desktop
  // panel), so endpoint state must live here to stay in sync.
  const [dirFrom, setDirFrom] = useState<DirectionsEndpoint | null>(null);
  const [dirTo, setDirTo] = useState<DirectionsEndpoint | null>(null);

  // A hover is only effective while its operator layer is toggled on — this
  // also neutralizes a stale hover when its layer gets hidden mid-hover.
  const operatorByRouteId = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const feature of geojson?.features ?? []) {
      map.set(
        feature.properties?.routeId as string,
        (feature.properties?.operatorCode as string | null) ?? null,
      );
    }
    return map;
  }, [geojson]);
  const hoveredOperator = hoveredRouteId
    ? operatorByRouteId.get(hoveredRouteId)
    : null;
  const visibleHoveredRouteId =
    hoveredRouteId &&
    !hiddenOperators.includes(
      hoveredOperator as (typeof hiddenOperators)[number],
    )
      ? hoveredRouteId
      : null;

  const effectiveHoverId =
    visibleHoveredRouteId && visibleHoveredRouteId !== selectedRouteId
      ? visibleHoveredRouteId
      : null;
  const hoverPreview =
    effectiveHoverId == null
      ? null
      : (routeHoverCache.get(effectiveHoverId) ??
        (fetchedHoverPreview?.routeId === effectiveHoverId
          ? fetchedHoverPreview.data
          : null));
  const results =
    query.trim().length < 2 ? { routes: [], stops: [] } : searchResults;
  const detail =
    selectedRouteId && routeDetail?.routeId === selectedRouteId
      ? routeDetail.detail
      : null;
  const hasDirections = directionsResults !== null && tab === "directions";
  const selectedDirect = useMemo(
    () =>
      directionsResults?.find((r) => r.routeId === selectedDirectId) ?? null,
    [directionsResults, selectedDirectId],
  );
  const selectedJourney = useMemo(
    () => fallbackResults?.find((j) => j.id === selectedJourneyId) ?? null,
    [fallbackResults, selectedJourneyId],
  );

  // State B = search-driven two-column; State C = direct open, one column
  // with detail under the search bar (no empty results panel).
  const twoColumnDetail = detailSource === "search";
  const panelLayout: PanelLayout = collapsed
    ? "collapsed"
    : twoColumnDetail
      ? "two"
      : "one";
  const panelLayoutRef = useRef<PanelLayout>(panelLayout);
  const detailSourceRef = useRef(detailSource);
  const libraryOpenRef = useRef(libraryOpen);
  useEffect(() => {
    panelLayoutRef.current = panelLayout;
  }, [panelLayout]);
  useEffect(() => {
    detailSourceRef.current = detailSource;
  }, [detailSource]);
  useEffect(() => {
    libraryOpenRef.current = libraryOpen;
  }, [libraryOpen]);

  useEffect(() => {
    fetch("/api/geo/routes")
      .then((res) => res.json())
      .then(setGeojson);
    fetch("/api/geo/hub-stops")
      .then((res) => res.json())
      .then((data: GeoJSON.FeatureCollection) => {
        setHubStops(
          data.features.map((feature) => ({
            id: feature.properties?.stopId as string,
            name: feature.properties?.name as string,
            nameAm: (feature.properties?.nameAm as string | null) ?? null,
            lat: (feature.geometry as GeoJSON.Point).coordinates[1],
            lon: (feature.geometry as GeoJSON.Point).coordinates[0],
          })),
        );
      });
  }, []);

  // Fetch stop list + full geometry for the hovered route (desktop).
  useEffect(() => {
    if (!effectiveHoverId) return;
    if (routeHoverCache.has(effectiveHoverId)) return;

    const controller = new AbortController();
    let cancelled = false;

    const handle = setTimeout(() => {
      const request = fetch(`/api/routes/${effectiveHoverId}/hover`, {
        signal: controller.signal,
      });
      request.catch(() => {});
      void request
        .then((res) => (res.ok ? res.json() : null))
        .then((data: RouteHoverPreview | null) => {
          if (cancelled || !data) return;
          routeHoverCache.set(effectiveHoverId, data);
          setFetchedHoverPreview({ routeId: effectiveHoverId, data });
        })
        .catch(() => {});
    }, 60);

    return () => {
      cancelled = true;
      clearTimeout(handle);
      controller.abort();
    };
  }, [effectiveHoverId]);

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !hoveredRouteId) return;
    const apply = () => applyRouteHoverTransitions(map);
    if (map.isStyleLoaded()) apply();
    else map.once("idle", apply);
  }, [hoveredRouteId, hoverPreview]);

  // Search-as-you-type. Skip while a direct (map/saved/deeplink) detail is
  // open — the query box holds the origin stop name as a label, not a search.
  useEffect(() => {
    if (detailSource === "direct") return;
    if (query.trim().length < 2) return;
    const ops = [...operatorFilter];
    const handle = setTimeout(async () => {
      const params = new URLSearchParams({ q: query });
      if (ops.length > 0) params.set("operators", ops.join(","));
      const res = await fetch(`/api/search?${params}`);
      setSearchResults(await res.json());
      ga.search(query);
    }, 250);
    return () => clearTimeout(handle);
    // operatorFilter is spread into `ops` so the effect re-runs on filter change.
  }, [query, detailSource, operatorFilter]);

  // Load route detail when a route is selected.
  useEffect(() => {
    if (!selectedRouteId) return;
    let cancelled = false;
    fetch(`/api/routes/${selectedRouteId}`)
      .then((res) => res.json())
      .then((data: RouteDetail) => {
        if (cancelled) return;
        setRouteDetail({ routeId: selectedRouteId, detail: data });
        // State C: label the search box with the origin stop (Maps POI pattern).
        if (detailSourceRef.current === "direct") {
          const origin = data.stops[0];
          if (origin) setQuery(localizedStopName(origin, locale));
        }
        if (data.geojson?.coordinates?.length) {
          mapRef.current?.fitBounds(
            boundsOf(data.geojson.coordinates as [number, number][]),
            {
              padding: fitPadding(
                panelLayoutRef.current,
                libraryOpenRef.current,
              ),
              duration: 800,
            },
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedRouteId]);

  // Fit the selected direct route or transfer journey (+ endpoints) on change.
  useEffect(() => {
    if (!endpoints) return;
    let coords: [number, number][] | null = null;
    if (selectedDirect) {
      coords = [...(selectedDirect.shape.coordinates as [number, number][])];
    } else if (selectedJourney) {
      coords = selectedJourney.legs.flatMap(
        (leg) => leg.shape.coordinates as [number, number][],
      );
    }
    if (!coords) return;
    coords.push(
      [endpoints.from.lon, endpoints.from.lat],
      [endpoints.to.lon, endpoints.to.lat],
    );
    mapRef.current?.fitBounds(boundsOf(coords), {
      padding: fitPadding(panelLayout, libraryOpen),
      duration: 700,
    });
  }, [selectedDirect, selectedJourney, endpoints, panelLayout, libraryOpen]);

  const selectRoute = (
    routeId: string,
    opts: { fromSearch?: boolean } = {},
  ) => {
    const fromSearch = Boolean(opts.fromSearch);
    if (fromSearch && query.trim().length >= 2) recordSearch(query);
    ga.selectRoute(routeId, operatorByRouteId.get(routeId));
    const source = fromSearch ? "search" : "direct";
    detailSourceRef.current = source;
    setSelectedStop(null);
    setHoveredRouteId(null);
    setSelectedRouteId(routeId);
    setDetailSource(source);
    setCollapsed(false);
    setSheetSnap("half");
    // Prefer an immediate label from the hover cache so the search box
    // fills before /api/routes returns.
    if (!fromSearch) {
      const preview = routeHoverCache.get(routeId);
      const origin = preview?.stops[0]?.name;
      if (origin) setQuery(origin);
    }
  };

  const selectStop = (
    stop: StopSearchResult,
    opts: { fromSearch?: boolean } = {},
  ) => {
    const fromSearch = Boolean(opts.fromSearch);
    if (fromSearch && query.trim().length >= 2) recordSearch(query);
    ga.selectStop(stop.id);
    const source = fromSearch ? "search" : "direct";
    detailSourceRef.current = source;
    setSelectedRouteId(null);
    setSelectedStop(stop);
    setDetailSource(source);
    setCollapsed(false);
    setStopBounceKey((k) => k + 1);
    setSheetSnap("half");
    if (!fromSearch) setQuery(stop.name);
    mapRef.current?.flyTo({
      center: [stop.lon, stop.lat],
      zoom: 15,
      duration: 800,
    });
  };

  // Save/unsave the selected route (optimistic; server confirms via refresh).
  const onToggleSave = (routeId: string) => {
    setSavedRouteIds((prev) => {
      const next = new Set(prev);
      if (next.has(routeId)) next.delete(routeId);
      else next.add(routeId);
      ga.saveRoute(routeId, next.has(routeId));
      return next;
    });
    void toggleSavedRoute({ routeId }).then((res) => {
      if (!res.ok) {
        // Roll back on failure.
        setSavedRouteIds(
          new Set(account?.savedRoutes.map((r) => r.routeId) ?? []),
        );
      } else {
        router.refresh();
      }
    });
  };

  // Share deep-link: open the route named by ?route=<id> on first load.
  const deepLinkedRef = useRef(false);
  useEffect(() => {
    if (deepLinkedRef.current) return;
    if (typeof window === "undefined") return;
    const routeId = new URLSearchParams(window.location.search).get("route");
    if (!routeId) return;
    deepLinkedRef.current = true;
    // Defer so this isn't a sync setState-in-effect cascade.
    queueMicrotask(() => {
      detailSourceRef.current = "direct";
      setSelectedRouteId(routeId);
      setDetailSource("direct");
      setSheetSnap("half");
    });
  }, [setSelectedRouteId, setSheetSnap]);

  /** Back navigation from a route/stop detail to the results (or map). */
  const clearSelection = () => {
    const wasDirect = detailSource === "direct";
    detailSourceRef.current = null;
    setSelectedRouteId(null);
    setSelectedStop(null);
    setDetailSource(null);
    if (wasDirect) setQuery("");
  };

  const onMapClick = (event: MapLayerMouseEvent) => {
    if (hasDirections) return;
    const feature = event.features?.find(
      (f) =>
        !hiddenOperators.includes(
          f.properties?.operatorCode as (typeof hiddenOperators)[number],
        ),
    );
    if (feature) selectRoute(feature.properties.routeId as string);
  };

  const previewRoute = useCallback((routeId: string | null) => {
    setHoveredRouteId(routeId);
  }, []);

  const onMapMouseMove = useCallback(
    (event: MapLayerMouseEvent) => {
      if (selectedRouteId || hasDirections) return;
      // Only hover routes whose operator layer is toggled on — hidden lines
      // are invisible (opacity 0) but still hit-testable in MapLibre.
      const feature = event.features?.find(
        (f) =>
          f.layer.id === "routes-all" &&
          !hiddenOperators.includes(
            f.properties?.operatorCode as (typeof hiddenOperators)[number],
          ),
      );
      const routeId = feature?.properties?.routeId as string | undefined;
      const canvas = mapRef.current?.getCanvas();
      if (canvas) canvas.style.cursor = routeId ? "pointer" : "";
      if (routeId && routeId !== hoveredRouteId) previewRoute(routeId);
      else if (!routeId && hoveredRouteId) previewRoute(null);
    },
    [
      hoveredRouteId,
      hasDirections,
      hiddenOperators,
      previewRoute,
      selectedRouteId,
    ],
  );

  const onMapMouseLeave = useCallback(() => {
    const canvas = mapRef.current?.getCanvas();
    if (canvas) canvas.style.cursor = "";
    if (!selectedRouteId) previewRoute(null);
  }, [previewRoute, selectedRouteId]);

  const onLocate = (coords: { lat: number; lon: number }) => {
    ga.useMyLocation();
    setMyLocation(coords);
    mapRef.current?.flyTo({
      center: [coords.lon, coords.lat],
      zoom: 15,
      duration: 900,
    });
  };

  const hoverFilter: FilterSpecification = visibleHoveredRouteId
    ? ["==", ["get", "routeId"], visibleHoveredRouteId]
    : ["==", ["get", "routeId"], ""];

  const visibleCodes = useMemo(
    () => [
      ...OPERATOR_CODES.filter((code) => !hiddenOperators.includes(code)),
      "UNKNOWN",
    ],
    [hiddenOperators],
  );

  const overlayActive = Boolean(
    visibleHoveredRouteId || detail || hasDirections,
  );

  /** Fade lines of hidden operators instead of hard filtering. */
  const routeOpacity = useMemo(
    () =>
      [
        "case",
        [
          "in",
          ["coalesce", ["get", "operatorCode"], "UNKNOWN"],
          ["literal", visibleCodes],
        ],
        overlayActive ? 0.18 : 0.62,
        0,
      ] as unknown as number,
    [visibleCodes, overlayActive],
  );

  const showHubStops =
    tab === "explore" &&
    !selectedRouteId &&
    !hasDirections &&
    !visibleHoveredRouteId;
  const showHoverStops = Boolean(
    visibleHoveredRouteId && hoverPreview?.stops.length && !selectedRouteId,
  );
  const showSelectedStops = Boolean(
    selectedRouteId && detail?.stops.length && !hasDirections,
  );

  /**
   * Selected-route overlay as open + closed features so only the disrupted
   * stretch gets the dashed style (same split the network geo already emits).
   */
  const detailGeojson = useMemo((): GeoJSON.FeatureCollection | null => {
    if (!selectedRouteId) return null;

    const fromNetwork = (geojson?.features ?? []).filter(
      (f) => f.properties?.routeId === selectedRouteId,
    );
    if (fromNetwork.length > 0) {
      return { type: "FeatureCollection", features: fromNetwork };
    }

    if (!detail?.geojson) return null;
    return {
      type: "FeatureCollection",
      features: selectedRouteFeaturesFromDetail(detail),
    };
  }, [selectedRouteId, geojson, detail]);

  const selectedLineColor =
    OPERATOR_META[detail?.operator?.code ?? "SHEGER"]?.color ?? "#15803D";

  const selectedClosedStopIds = useMemo(() => {
    if (!detail?.closure) return undefined;
    return closedStopIds(
      {
        kind: detail.closure.kind ?? "WHOLE_ROUTE",
        fromStopId: detail.closure.fromStopId ?? null,
        toStopId: detail.closure.toStopId ?? null,
      },
      detail.stops,
    );
  }, [detail]);

  /**
   * The drawn journey: for a direct route, its ride line + two walk legs (to
   * the boarding stop / from the alighting stop). For a transfer journey, each
   * OTP leg (transit colored by operator, walk dotted).
   */
  const directionsGeojson = useMemo(() => {
    if (selectedDirect && endpoints) {
      const color = selectedDirect.operator?.color ?? "#1A73E8";
      const features: GeoJSON.Feature[] = [
        {
          type: "Feature",
          geometry: selectedDirect.shape,
          properties: { kind: "transit", color },
        },
        {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: [
              [endpoints.from.lon, endpoints.from.lat],
              [selectedDirect.board.lon, selectedDirect.board.lat],
            ],
          },
          properties: { kind: "walk" },
        },
        {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: [
              [selectedDirect.alight.lon, selectedDirect.alight.lat],
              [endpoints.to.lon, endpoints.to.lat],
            ],
          },
          properties: { kind: "walk" },
        },
      ];
      return {
        type: "FeatureCollection",
        features,
      } as GeoJSON.FeatureCollection;
    }
    if (selectedJourney) {
      const features: GeoJSON.Feature[] = selectedJourney.legs.map((leg) => ({
        type: "Feature",
        geometry: leg.shape,
        properties:
          leg.mode === "WALK"
            ? { kind: "walk" }
            : { kind: "transit", color: leg.operator?.color ?? "#1A73E8" },
      }));
      return {
        type: "FeatureCollection",
        features,
      } as GeoJSON.FeatureCollection;
    }
    return null;
  }, [selectedDirect, selectedJourney, endpoints]);

  const hasSearchResults =
    detailSource !== "direct" &&
    query.trim().length >= 2 &&
    (results.routes.length > 0 || results.stops.length > 0);

  const openDirectionsTo = (stop: StopSearchResult) => {
    setDirTo({ ...stop });
    setTab("directions");
    setSheetSnap("half");
  };

  const exitDirections = () => {
    setDirectionsResults(null);
    setSelectedDirectId(null);
    setFallbackResults(null);
    setSelectedJourneyId(null);
    setDirOperators(new Set());
    setEndpoints(null);
  };

  /** Sheet/panel content (rendered in both the mobile sheet and desktop panel). */
  const sheetContent = (
    <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
      {libraryOpen && (
        <LibraryIconRail
          section={librarySection}
          onSelect={(section) =>
            setLibrarySection((prev) => (prev === section ? null : section))
          }
          unseenCount={account?.unseenCount ?? 0}
          signedIn={Boolean(user)}
        />
      )}

      <div className="flex w-96 max-w-full min-w-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
        {/* Header: hamburger + brand + tabs */}
        <div className="flex items-center gap-1.5">
          <LibraryMenuButton
            open={libraryOpen}
            onToggle={() => {
              setLibraryOpen((open) => {
                if (open) {
                  setLibrarySection(null);
                } else {
                  setLibrarySection(user ? "saved" : "recent");
                }
                return !open;
              });
            }}
          />
          <div className="min-w-0">
            <DandiiLogo />
          </div>
          <div className="ml-auto flex shrink-0 rounded-full bg-[#F1F3F4] p-0.5">
            {(["explore", "directions"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  if (t === "explore") exitDirections();
                }}
                className={cx(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold capitalize",
                  tab === t
                    ? "bg-white text-[#1A73E8] shadow-sm"
                    : "text-[#5F6368]",
                )}
              >
                {tMap(t)}
              </button>
            ))}
          </div>
        </div>

        {tab === "explore" ? (
          <div className="flex flex-col gap-2.5">
            {/* Search (desktop panel; mobile uses the floating pill) */}
            <div className="relative max-sm:hidden">
              <SearchLg className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-[#5F6368]" />
              <input
                value={query}
                onChange={(e) => {
                  const next = e.target.value;
                  setQuery(next);
                  // Typing while a direct POI is open → leave State C and search.
                  if (detailSource === "direct") {
                    setSelectedRouteId(null);
                    setSelectedStop(null);
                    setDetailSource(null);
                  }
                }}
                placeholder={tMap("searchPlaceholder")}
                className="w-full rounded-full bg-[#F1F3F4] py-2.5 pr-4 pl-10 text-[14px] text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:outline-2 focus:outline-[#1A73E8]"
              />
            </div>

            {/* Agency filter chips — narrow search results by operator. */}
            {query.trim().length >= 2 && detailSource !== "direct" && (
              <div className="flex flex-wrap gap-1.5">
                {OPERATOR_CODES.map((code) => {
                  const meta = OPERATOR_META[code];
                  const active = operatorFilter.has(code);
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => toggleOperatorFilter(code)}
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
                        style={{
                          background: active
                            ? "rgba(255,255,255,0.9)"
                            : meta.color,
                        }}
                      />
                      {meta.short}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Library section body (Saved / Recent / Submissions) */}
            {libraryOpen &&
              librarySection &&
              query.trim().length < 2 &&
              !selectedStop &&
              !detail && (
                <LibraryPanel
                  section={librarySection}
                  account={account}
                  recents={recentSearches}
                  onSelectRoute={(routeId) => selectRoute(routeId)}
                  onSelectRecent={(q) => setQuery(q)}
                  signedIn={Boolean(user)}
                />
              )}

            {/* Results stay visible beside the detail panel on desktop
                (Google-Maps style); on mobile the detail takes over the sheet. */}
            {hasSearchResults && (
              <div
                className={cx(
                  "flex flex-col gap-0.5",
                  (detail || selectedStop) && "max-sm:hidden",
                )}
              >
                {results.routes.length > 0 && (
                  <div className="mt-1 text-[10.5px] font-semibold tracking-wide text-[#5F6368] uppercase">
                    {tMap("routes")}
                  </div>
                )}
                {results.routes.map((route) => (
                  <button
                    key={route.id}
                    onClick={() => selectRoute(route.id, { fromSearch: true })}
                    onMouseEnter={() => previewRoute(route.id)}
                    onMouseLeave={() => previewRoute(null)}
                    className={cx(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left",
                      route.id === selectedRouteId
                        ? "bg-[#E8F0FE]"
                        : "hover:bg-[#F8F9FA]",
                    )}
                  >
                    <RouteChip
                      shortName={route.shortName}
                      operatorCode={route.operatorCode}
                      size="sm"
                    />
                    <span className="min-w-0 truncate text-[13px] text-[#202124]">
                      {route.longName}
                    </span>
                  </button>
                ))}
                {results.stops.length > 0 && (
                  <div className="mt-1 text-[10.5px] font-semibold tracking-wide text-[#5F6368] uppercase">
                    {tMap("stops")}
                  </div>
                )}
                {results.stops.map((stop) => (
                  <button
                    key={stop.id}
                    onClick={() => selectStop(stop, { fromSearch: true })}
                    className={cx(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left",
                      stop.id === selectedStop?.id
                        ? "bg-[#E8F0FE]"
                        : "hover:bg-[#F8F9FA]",
                    )}
                  >
                    <span className="size-2.5 shrink-0 rounded-full border-[3px] border-[#1A73E8] bg-white" />
                    <span className="min-w-0 flex-1 truncate text-[13px] text-[#202124]">
                      {localizedStopName(stop, locale)}
                    </span>
                    {stop.count && stop.count > 1 && (
                      <span className="shrink-0 rounded-full bg-[#F1F3F4] px-1.5 py-0.5 text-[10.5px] font-medium text-[#5F6368]">
                        {tMap("stopsCount", { count: stop.count })}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {query.trim().length >= 2 &&
              detailSource !== "direct" &&
              !hasSearchResults && (
                <div className="py-2 text-center text-[13px] text-[#80868B]">
                  {tMap("noResults")}
                </div>
              )}

            {/* Detail under search: always on mobile; on desktop only for
                State C (direct open). State B uses the right-hand side panel. */}
            {(selectedStop || detail) && (
              <div
                className={cx(
                  "flex flex-col gap-2",
                  twoColumnDetail && "sm:hidden",
                )}
              >
                <button
                  onClick={clearSelection}
                  className="flex cursor-pointer items-center gap-1.5 self-start rounded-full px-2 py-1 text-[13px] font-semibold text-[#1A73E8] hover:bg-[#F1F3F4]"
                >
                  ←{" "}
                  {detailSource === "search"
                    ? tMap("backToResults")
                    : tc("close")}
                </button>
                {selectedStop && !detail && (
                  <StopCard
                    stop={selectedStop}
                    onDirections={openDirectionsTo}
                  />
                )}
                {detail && (
                  <RouteSheet
                    detail={detail}
                    onClose={clearSelection}
                    signedIn={Boolean(user)}
                    isSaved={savedRouteIds.has(detail.id)}
                    onToggleSave={() => onToggleSave(detail.id)}
                    selectedRoute={
                      detail
                        ? { id: detail.id, shortName: detail.shortName }
                        : null
                    }
                  />
                )}
              </div>
            )}

            {/* Operator legend when browsing (no search / selection / library list). */}
            {query.trim().length < 2 &&
              !selectedStop &&
              !detail &&
              !(libraryOpen && librarySection) && (
                <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 pt-0.5">
                  {Object.values(OPERATOR_META).map((meta) => (
                    <span
                      key={meta.code}
                      className={cx(
                        "flex items-center gap-1.5 text-[11.5px] font-medium",
                        hiddenOperators.includes(meta.code)
                          ? "text-[#BDC1C6] line-through"
                          : "text-[#5F6368]",
                      )}
                    >
                      <span
                        className="h-1 w-4 rounded-sm"
                        style={{ background: meta.color }}
                      />
                      {meta.short}
                    </span>
                  ))}
                </div>
              )}
          </div>
        ) : (
          <DirectionsPanel
            from={dirFrom}
            to={dirTo}
            setFrom={setDirFrom}
            setTo={setDirTo}
            results={directionsResults}
            fallback={fallbackResults}
            operators={dirOperators}
            onToggleOperator={toggleDirOperator}
            selectedRouteId={selectedDirectId}
            onSelectRoute={setSelectedDirectId}
            selectedJourneyId={selectedJourneyId}
            onSelectJourney={setSelectedJourneyId}
            onResults={setDirectionsResults}
            onFallback={setFallbackResults}
            onEndpoints={setEndpoints}
          />
        )}
      </div>
    </div>
  );

  const accountMenu =
    user && account ? (
      <AccountMenu user={user} unseenCount={account.unseenCount} />
    ) : null;

  return (
    <div className="fixed inset-0 h-dvh w-full overflow-hidden">
      <MapGl
        ref={mapRef}
        initialViewState={{ ...ADDIS_CENTER, zoom: 11.5 }}
        mapStyle={BASEMAP_STYLE}
        canvasContextAttributes={{ preserveDrawingBuffer: true }}
        interactiveLayerIds={["routes-all"]}
        onClick={onMapClick}
        onMouseMove={onMapMouseMove}
        onMouseLeave={onMapMouseLeave}
        style={{ width: "100%", height: "100%" }}
      >
        {geojson && (
          <Source id="routes" type="geojson" data={geojson}>
            <Layer
              id="routes-all"
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": ROUTE_LINE_COLOR,
                "line-width": ROUTE_LINE_WIDTH,
                "line-opacity": routeOpacity,
                "line-opacity-transition": { duration: 350, delay: 0 },
              }}
            />
            {visibleHoveredRouteId ? (
              <Layer
                id="routes-hover-casing"
                type="line"
                filter={hoverFilter}
                layout={{ "line-cap": "round", "line-join": "round" }}
                paint={{
                  "line-color": "#FFFFFF",
                  "line-width": ROUTE_HOVER_CASING_WIDTH,
                  "line-opacity": 0.95,
                }}
              />
            ) : null}
            {visibleHoveredRouteId ? (
              <Layer
                id="routes-hover-line"
                type="line"
                filter={hoverFilter}
                layout={{ "line-cap": "round", "line-join": "round" }}
                paint={{
                  "line-color": ROUTE_LINE_COLOR,
                  "line-width": ROUTE_HOVER_LINE_WIDTH,
                  "line-opacity": 1,
                }}
              />
            ) : null}
          </Source>
        )}

        <StopMarkersLayer
          id="hub-stops"
          stops={hubStops}
          variant="hub"
          visible={showHubStops}
        />

        {detailGeojson && !hasDirections && (
          <Source id="selected-route" type="geojson" data={detailGeojson}>
            <Layer
              id="selected-route-casing"
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{ "line-color": "#FFFFFF", "line-width": 8 }}
            />
            <Layer
              id="selected-route-open"
              type="line"
              filter={["!=", ["get", "closed"], true]}
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": selectedLineColor,
                "line-width": 4.5,
              }}
            />
            <Layer
              id="selected-route-closed"
              type="line"
              filter={["==", ["get", "closed"], true]}
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": CLOSED_ROUTE_COLOR,
                "line-width": 4.5,
                "line-dasharray": [2, 1.5],
              }}
            />
          </Source>
        )}

        <StopMarkersLayer
          id="hover-stops"
          stops={hoverPreview?.stops ?? []}
          variant="route"
          visible={showHoverStops}
          onLine
        />
        <StopMarkersLayer
          id="selected-stops"
          stops={detail?.stops ?? []}
          variant="route"
          visible={showSelectedStops}
          onLine
          closedStopIds={selectedClosedStopIds}
        />

        {/* Directions: the selected route's ride line + dotted walk legs. */}
        {directionsGeojson && hasDirections && (
          <Source id="directions" type="geojson" data={directionsGeojson}>
            <Layer
              id="dir-transit-casing"
              type="line"
              filter={["==", ["get", "kind"], "transit"]}
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{ "line-color": "#FFFFFF", "line-width": 9 }}
            />
            <Layer
              id="dir-transit"
              type="line"
              filter={["==", ["get", "kind"], "transit"]}
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{ "line-color": ["get", "color"], "line-width": 5.5 }}
            />
            {/* Walk legs to the boarding stop / from the alighting stop. */}
            <Layer
              id="dir-walk"
              type="line"
              filter={["==", ["get", "kind"], "walk"]}
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": "#5F6368",
                "line-width": 3,
                "line-dasharray": [0.3, 1.8],
              }}
            />
          </Source>
        )}

        {/* Board / alight stops on the selected direct route. */}
        <StopMarkersLayer
          id="dir-stops"
          stops={
            hasDirections && selectedDirect
              ? [selectedDirect.board, selectedDirect.alight]
              : []
          }
          variant="route"
          visible={Boolean(hasDirections && selectedDirect)}
          onLine
        />

        {/* Endpoint markers — the blue dot system. */}
        {endpoints && hasDirections && (
          <>
            <BlueDotMarker
              longitude={endpoints.from.lon}
              latitude={endpoints.from.lat}
              label={localizedStopName(endpoints.from, locale)}
              pulse
              onClick={() =>
                mapRef.current?.flyTo({
                  center: [endpoints.from.lon, endpoints.from.lat],
                  zoom: 15,
                  duration: 600,
                })
              }
            />
            <BlueDotMarker
              longitude={endpoints.to.lon}
              latitude={endpoints.to.lat}
              label={localizedStopName(endpoints.to, locale)}
              color="#D93025"
              onClick={() =>
                mapRef.current?.flyTo({
                  center: [endpoints.to.lon, endpoints.to.lat],
                  zoom: 15,
                  duration: 600,
                })
              }
            />
          </>
        )}

        {selectedStop && !hasDirections && (
          <BlueDotMarker
            key={stopBounceKey}
            longitude={selectedStop.lon}
            latitude={selectedStop.lat}
            label={localizedStopName(selectedStop, locale)}
            bounce
            onClick={() => selectStop(selectedStop)}
          />
        )}

        {myLocation && (
          <BlueDotMarker
            longitude={myLocation.lon}
            latitude={myLocation.lat}
            label="Your location"
            pulse
          />
        )}
      </MapGl>

      {/* Mobile: floating top search pill + auth avatar */}
      <div className="absolute inset-x-3 top-3 z-20 flex items-center gap-2 sm:hidden">
        <div className="relative flex-1">
          <SearchLg className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-[#5F6368]" />
          <input
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              if (detailSource === "direct") {
                setSelectedRouteId(null);
                setSelectedStop(null);
                setDetailSource(null);
              }
            }}
            onFocus={() => {
              setTab("explore");
              setSheetSnap("half");
            }}
            placeholder={tMap("searchPlaceholderMobile")}
            className="h-12 w-full rounded-full bg-white pr-4 pl-11 text-[15px] text-[#202124] shadow-[0_1px_6px_rgba(0,0,0,0.25)] placeholder:text-[#5F6368] focus:outline-none"
          />
        </div>
        <LocaleToggle className="h-12 items-center bg-white shadow-[0_1px_6px_rgba(0,0,0,0.25)]" />
        {accountMenu ?? (
          <Link
            href="/sign-in"
            aria-label="Sign in"
            className="flex h-12 shrink-0 items-center rounded-full bg-white px-4 text-[13px] font-semibold text-[#1A73E8] shadow-[0_1px_6px_rgba(0,0,0,0.25)]"
          >
            Sign in
          </Link>
        )}
      </div>

      {/* Desktop: language toggle + account drawer (signed in) or sign-in pill */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2 max-sm:hidden">
        <LocaleToggle className="bg-white shadow-[0_1px_6px_rgba(0,0,0,0.2)]" />
        {accountMenu ?? (
          <Link
            href="/sign-in"
            className="rounded-full bg-[#152018] px-4 py-2 text-[13px] font-semibold text-white shadow-lg hover:bg-[#24352A]"
          >
            Sign in
          </Link>
        )}
      </div>

      {/* Desktop: State B detail column beside the search/results panel.
          State C keeps detail under search in the left panel instead. */}
      {tab === "explore" && twoColumnDetail && (detail || selectedStop) && (
        <div
          className={cx(
            "absolute top-4 z-30 hidden max-h-[calc(100dvh-6rem)] w-96 flex-col overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/5 sm:flex",
            libraryOpen ? "left-[29rem]" : "left-[26rem]",
          )}
        >
          <div className="flex items-center gap-1 border-b border-[#EEF1EA] px-3 py-2">
            <button
              type="button"
              onClick={clearSelection}
              aria-label="Back"
              className="flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[13px] font-semibold text-[#1A73E8] hover:bg-[#F1F3F4]"
            >
              ← {tMap("backToResults")}
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {selectedStop && !detail && (
              <StopCard stop={selectedStop} onDirections={openDirectionsTo} />
            )}
            {detail && (
              <RouteSheet
                detail={detail}
                onClose={clearSelection}
                signedIn={Boolean(user)}
                selectedRoute={
                  detail ? { id: detail.id, shortName: detail.shortName } : null
                }
                isSaved={savedRouteIds.has(detail.id)}
                onToggleSave={() => onToggleSave(detail.id)}
              />
            )}
          </div>
        </div>
      )}

      <FloatingControls onLocate={onLocate} />
      <LayersPanel />
      <BottomSheet
        desktopHidden={collapsed}
        onCollapse={() => setCollapsed(true)}
        onExpand={() => setCollapsed(false)}
      >
        {sheetContent}
      </BottomSheet>
    </div>
  );
}

/** Fallback when network geo isn't loaded yet — split detail shape client-side. */
function selectedRouteFeaturesFromDetail(
  detail: RouteDetail,
): GeoJSON.Feature[] {
  const geometry = detail.geojson;
  if (!geometry) return [];

  const closure = detail.closure;
  if (!closure || closure.kind === "WHOLE_ROUTE" || !closure.kind) {
    return [
      {
        type: "Feature",
        geometry,
        properties: {
          routeId: detail.id,
          closed: Boolean(closure),
        },
      },
    ];
  }

  const range: ClosureRange = {
    kind: closure.kind,
    fromStopId: closure.fromStopId ?? null,
    toStopId: closure.toStopId ?? null,
  };
  const seqById = new Map(detail.stops.map((s, i) => [s.id, i]));
  const window = closedWindow(range, seqById);
  const from = window ? detail.stops[window.start] : null;
  const to = window ? detail.stops[window.end] : null;
  if (!from || !to) {
    return [
      {
        type: "Feature",
        geometry,
        properties: { routeId: detail.id, closed: true },
      },
    ];
  }

  const split = splitShapeByClosureWindow(
    geometry.coordinates,
    { lat: from.lat, lon: from.lon },
    { lat: to.lat, lon: to.lon },
  );
  if (!split) {
    return [
      {
        type: "Feature",
        geometry,
        properties: { routeId: detail.id, closed: true },
      },
    ];
  }

  const features: GeoJSON.Feature[] = split.open.map((coords, i) => ({
    type: "Feature",
    id: `${detail.id}:open:${i}`,
    geometry: { type: "LineString", coordinates: coords },
    properties: { routeId: detail.id, closed: false, segment: "open" },
  }));
  features.push({
    type: "Feature",
    id: `${detail.id}:closed`,
    geometry: { type: "LineString", coordinates: split.closed },
    properties: { routeId: detail.id, closed: true, segment: "closed" },
  });
  return features;
}
