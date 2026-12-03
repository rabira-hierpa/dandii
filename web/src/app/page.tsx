import { PublicMap } from "@/features/map/components/public-map";
import { getAccountData, type AccountData } from "@/lib/account";
import { CONSOLE_ROLES, type AppRole } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import type { ActiveUser } from "@/types/map";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();
  const role = (session?.user.role ?? "user") as AppRole;
  let activeUser: ActiveUser | null = null;
  let account: AccountData | null = null;

  if (session) {
    account = await getAccountData(session.user.id);
    activeUser = {
      name: session.user.name,
      email: session.user.email,
      hasConsoleAccess: CONSOLE_ROLES.includes(role),
    };
  }

  return <PublicMap user={activeUser} account={account} />;
}
