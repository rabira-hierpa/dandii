"use client";

import { useEffect, useRef, useState } from "react";
import type { Key } from "react-aria-components";
import { useLocale } from "next-intl";
import { Select } from "@/components/base/select/select";
import type { SelectItemType } from "@/components/base/select/select-shared";
import { fetchJson } from "@/features/map/lib/api";
import { isSearchQuery, SEARCH_DEBOUNCE_MS } from "@/features/map/lib/search";
import type { DirectionsEndpoint } from "@/features/map/types/directions";
import type { SearchResults } from "@/features/map/types/search";
import { localizedStopName } from "@/lib/stop-i18n";
import type { StopSearchResult } from "@/types/map";
import { cx } from "@/utils/cx";

interface EndpointInputProps {
  placeholder: string;
  value: DirectionsEndpoint | null;
  onSelect: (stop: DirectionsEndpoint | null) => void;
  dotClass: string;
}

/** Type-ahead stop picker for one end of a journey. */
export function EndpointInput({ placeholder, value, onSelect, dotClass }: Readonly<EndpointInputProps>) {
  const [query, setQuery] = useState("");
  const [fetched, setFetched] = useState<SelectItemType[]>([]);
  const stopsById = useRef(new Map<string, StopSearchResult>());
  const locale = useLocale();
  const inputValue = value ? localizedStopName(value, locale) : query;
  // react-aria ComboBox requires selectedKey to exist inside `items`. When a
  // stop is selected the collection must be exactly that item — filtering it
  // out (e.g. `[]`) makes react-aria clear the field on the next render, which
  // wiped one endpoint whenever the user typed in the other.
  const items = itemsFor(value, query, fetched, locale);

  useEffect(() => {
    if (value || !isSearchQuery(query)) return;
    const controller = new AbortController();
    const handle = setTimeout(async () => {
      const data = await fetchJson<Partial<SearchResults>>(
        `/api/search?q=${encodeURIComponent(query)}`,
        controller.signal,
      );
      if (!data || controller.signal.aborted) return;
      const stops = data.stops ?? [];
      for (const stop of stops) stopsById.current.set(stop.id, stop);
      setFetched(stops.map((stop) => ({ id: stop.id, label: localizedStopName(stop, locale) })));
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      clearTimeout(handle);
      controller.abort();
    };
  }, [query, value, locale]);

  const handleSelection = (key: Key | null) => {
    if (key == null) return onSelect(null);
    const stop = stopsById.current.get(String(key));
    if (!stop) return;
    onSelect(stop);
    setQuery("");
  };

  return (
    <div className="flex items-center gap-2.5">
      <span className={cx("size-2.5 shrink-0 rounded-full", dotClass)} />
      <div className="min-w-0 flex-1">
        <Select.ComboBox
          aria-label={placeholder}
          shortcut={false}
          size="sm"
          placeholder={placeholder}
          inputValue={inputValue}
          onInputChange={(next) => {
            if (value) onSelect(null);
            setQuery(next);
          }}
          selectedKey={value?.id ?? null}
          onSelectionChange={handleSelection}
          items={items}
          allowsEmptyCollection
        >
          {(item) => <Select.Item id={item.id} label={item.label} />}
        </Select.ComboBox>
      </div>
    </div>
  );
}

function itemsFor(
  value: DirectionsEndpoint | null,
  query: string,
  fetched: SelectItemType[],
  locale: string,
): SelectItemType[] {
  if (value) return [{ id: value.id, label: localizedStopName(value, locale) }];
  return isSearchQuery(query) ? fetched : [];
}
