import { getCurrentUser } from "@/lib/server";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { AddressesManager } from "@/components/account/addresses-manager";

export default async function AddressesPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const sp = await searchParams;
  const t = await getDictionary(resolveLocale(sp.locale));
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-bold">{t.account.addresses}</h1>
      <AddressesManager
        initial={user.addresses.map((a) => ({
          id: a.id,
          fullName: a.fullName,
          addressLine1: a.addressLine1,
          addressLine2: a.addressLine2,
          city: a.city,
          state: a.state,
          country: a.country,
          postalCode: a.postalCode,
          phone: a.phone,
          isDefault: a.isDefault,
        }))}
      />
    </div>
  );
}
