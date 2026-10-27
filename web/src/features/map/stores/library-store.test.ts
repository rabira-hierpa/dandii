import { beforeEach, describe, expect, it } from "vitest";
import { useLibraryStore } from "@/features/map/stores/library-store";

beforeEach(() => useLibraryStore.setState(useLibraryStore.getInitialState()));

describe("toggle", () => {
  it("opens on Saved for a signed-in user", () => {
    useLibraryStore.getState().toggle(true);
    expect(useLibraryStore.getState()).toMatchObject({ open: true, section: "saved" });
  });

  it("opens on Recent for a visitor, who has nothing saved", () => {
    useLibraryStore.getState().toggle(false);
    expect(useLibraryStore.getState()).toMatchObject({ open: true, section: "recent" });
  });

  it("closes and forgets the section when toggled while open", () => {
    useLibraryStore.getState().toggle(true);
    useLibraryStore.getState().toggle(true);
    expect(useLibraryStore.getState()).toMatchObject({ open: false, section: null });
  });
});

describe("selectSection", () => {
  it("switches section, and collapses the body when the active one is picked again", () => {
    useLibraryStore.getState().toggle(true);
    useLibraryStore.getState().selectSection("submissions");
    expect(useLibraryStore.getState().section).toBe("submissions");
    useLibraryStore.getState().selectSection("submissions");
    expect(useLibraryStore.getState().section).toBeNull();
  });
});
