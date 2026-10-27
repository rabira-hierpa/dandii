// @vitest-environment jsdom
import { act, renderHook, waitFor, cleanup } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi, afterEach } from "vitest";
import { useSavedRoutes } from "@/features/map/hooks/use-saved-routes";
import type { AccountData } from "@/lib/account";

const refresh = vi.hoisted(() => vi.fn());
const toggleSavedRoute = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/actions/saved-routes", () => ({ toggleSavedRoute }));
vi.mock("@/lib/gtag", () => ({ ga: { saveRoute: vi.fn() } }));

const account = (...ids: string[]) =>
  ({ savedRoutes: ids.map((routeId) => ({ routeId })) }) as unknown as AccountData;

// The hook resyncs when the `account` prop changes identity, as it does after a
// server refresh. Fixtures are therefore built once, outside the render callback.
const none = account();
const withR1 = account("r1");
const withR9 = account("r9");
const withR2 = account("r2");

beforeEach(() => {
  refresh.mockReset();
  toggleSavedRoute.mockReset();
});

afterEach(cleanup);

describe("useSavedRoutes", () => {
  it("starts from the account's saved routes", () => {
    const { result } = renderHook(() => useSavedRoutes(withR1));
    expect(result.current.isSaved("r1")).toBe(true);
    expect(result.current.isSaved("r2")).toBe(false);
  });

  it("is empty for a signed-out visitor", () => {
    const { result } = renderHook(() => useSavedRoutes(null));
    expect(result.current.isSaved("r1")).toBe(false);
  });

  it("saves optimistically, then refreshes once the server confirms", async () => {
    toggleSavedRoute.mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useSavedRoutes(none));

    act(() => result.current.toggle("r1"));
    expect(result.current.isSaved("r1")).toBe(true);
    expect(toggleSavedRoute).toHaveBeenCalledWith({ routeId: "r1" });
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(result.current.isSaved("r1")).toBe(true);
  });

  it("rolls back to the server's list when the save fails", async () => {
    toggleSavedRoute.mockResolvedValue({ ok: false });
    const { result } = renderHook(() => useSavedRoutes(withR9));

    act(() => result.current.toggle("r1"));
    expect(result.current.isSaved("r1")).toBe(true);
    await waitFor(() => expect(result.current.isSaved("r1")).toBe(false));
    expect(result.current.isSaved("r9")).toBe(true);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("unsaves a saved route", async () => {
    toggleSavedRoute.mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useSavedRoutes(withR1));
    act(() => result.current.toggle("r1"));
    expect(result.current.isSaved("r1")).toBe(false);
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it("takes the new server list when the account prop changes", () => {
    const { result, rerender } = renderHook(({ acc }) => useSavedRoutes(acc), {
      initialProps: { acc: withR1 },
    });
    rerender({ acc: withR2 });
    expect(result.current.isSaved("r1")).toBe(false);
    expect(result.current.isSaved("r2")).toBe(true);
  });
});
