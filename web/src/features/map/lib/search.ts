export const MIN_QUERY_LENGTH = 2;
export const SEARCH_DEBOUNCE_MS = 250;
export const HOVER_FETCH_DELAY_MS = 60;

/** True when the text is long enough to be sent to the search API. */
export function isSearchQuery(query: string): boolean {
  return query.trim().length >= MIN_QUERY_LENGTH;
}
