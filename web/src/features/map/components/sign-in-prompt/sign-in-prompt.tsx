import Link from "next/link";

/** Inline nudge shown where a library section needs an account. */
export function SignInPrompt({ action }: Readonly<{ action: string }>) {
  return (
    <p className="py-3 text-[13px] text-[#80868B]">
      <Link href="/sign-in" className="font-semibold text-[#1A73E8] hover:underline">
        Sign in
      </Link>{" "}
      to {action}.
    </p>
  );
}
