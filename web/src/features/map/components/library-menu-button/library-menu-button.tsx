import { Menu01 } from "@untitledui/icons";

interface LibraryMenuButtonProps {
  open: boolean;
  onToggle: () => void;
}

/** Hamburger control that sits immediately before the brand wordmark. */
export function LibraryMenuButton({ open, onToggle }: Readonly<LibraryMenuButtonProps>) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={open ? "Close library" : "Open library"}
      aria-expanded={open}
      className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
    >
      <Menu01 className="size-5" />
    </button>
  );
}
