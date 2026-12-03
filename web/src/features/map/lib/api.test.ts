import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchJson } from "@/features/map/lib/api";

afterEach(() => vi.unstubAllGlobals());

describe("fetchJson", () => {
  it("parses a successful response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ a: 1 }) }));
    expect(await fetchJson<{ a: number }>("/x")).toEqual({ a: 1 });
  });

  it("resolves null for a non-2xx response rather than parsing an error body", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "x" }) }));
    expect(await fetchJson("/x")).toBeNull();
  });

  it("resolves null when the request fails or is aborted", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await fetchJson("/x")).toBeNull();
  });
});
