"use client";

import { LocaleToggle } from "@/components/foundations/locale-toggle";
import { AccountSlot } from "@/features/map/components/account-slot";

/** Desktop: language toggle and account drawer (or sign-in pill) at the top right. */
export function DesktopTopBar() {
  return (
    <div className="absolute top-4 right-4 z-20 flex items-center gap-2 max-sm:hidden">
      <LocaleToggle className="bg-white shadow-[0_1px_6px_rgba(0,0,0,0.2)]" />
      <AccountSlot signInClassName="rounded-full bg-[#152018] px-4 py-2 text-[13px] font-semibold text-white shadow-lg hover:bg-[#24352A]" />
    </div>
  );
}
