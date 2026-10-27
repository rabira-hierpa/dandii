import { create } from "zustand";
import type { LibrarySection } from "@/features/map/types/layout";

/** The hamburger library rail: Saved / Recent / Fare submissions. */
interface LibraryState {
  open: boolean;
  section: LibrarySection | null;

  /** Opening lands on Saved for signed-in users, Recent otherwise. */
  toggle: (signedIn: boolean) => void;
  /** Picking the active section again closes it. */
  selectSection: (section: LibrarySection) => void;
}

export const useLibraryStore = create<LibraryState>((set) => ({
  open: false,
  section: null,

  toggle: (signedIn) =>
    set((state) =>
      state.open
        ? { open: false, section: null }
        : { open: true, section: signedIn ? "saved" : "recent" },
    ),
  selectSection: (section) =>
    set((state) => ({ section: state.section === section ? null : section })),
}));
