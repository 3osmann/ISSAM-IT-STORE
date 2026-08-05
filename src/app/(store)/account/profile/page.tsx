import { getCurrentUser } from "@/lib/server";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { ProfileForm } from "@/components/account/profile-form";
import { PasswordForm } from "@/components/account/password-form";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const sp = await searchParams;
  const t = await getDictionary(resolveLocale(sp.locale));
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">{t.account.profile}</h1>
      <ProfileForm user={{ name: user.name, phone: user.phone, image: user.image, email: user.email, locale: user.locale ?? "en" }} />
      <PasswordForm />
    </div>
  );
}
