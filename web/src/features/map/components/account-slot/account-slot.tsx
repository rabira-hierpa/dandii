"use client";

import Link from "next/link";
import { AccountMenu } from "@/features/map/components/account-menu";
import { useMapView } from "@/features/map/context/map-view-context";
import { cx } from "@/utils/cx";

interface AccountSlotProps {
  /** Classes for the sign-in link when the visitor is signed out. */
  signInClassName: string;
  signInAriaLabel?: string;
}

/** The account drawer for a signed-in user, the sign-in link otherwise. */
export function AccountSlot({ signInClassName, signInAriaLabel }: Readonly<AccountSlotProps>) {
  const { user, account } = useMapView();
  if (user && account) return <AccountMenu user={user} unseenCount={account.unseenCount} />;
  return (
    <Link href="/sign-in" aria-label={signInAriaLabel} className={cx(signInClassName)}>
      Sign in
    </Link>
  );
}
