"use client";

import { LocaleToggle } from "@/components/foundations/locale-toggle";
import { AccountSlot } from "@/features/map/components/account-slot";
import { SearchField } from "@/features/map/components/search-field";

/** Mobile: floating search pill, language toggle and account control over the map. */
export function MobileTopBar() {
  return (
    <div className="absolute inset-x-3 top-3 z-20 flex items-center gap-2 sm:hidden">
      <SearchField variant="floating" />
      <LocaleToggle className="h-12 items-center bg-white shadow-[0_1px_6px_rgba(0,0,0,0.25)]" />
      <AccountSlot
        signInAriaLabel="Sign in"
        signInClassName="flex h-12 shrink-0 items-center rounded-full bg-white px-4 text-[13px] font-semibold text-[#1A73E8] shadow-[0_1px_6px_rgba(0,0,0,0.25)]"
      />
    </div>
  );
}
