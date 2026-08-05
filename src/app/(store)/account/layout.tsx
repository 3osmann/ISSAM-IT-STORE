import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AccountNav } from "@/components/account/account-nav";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/login?callbackUrl=/account");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <AccountNav user={session.user} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
